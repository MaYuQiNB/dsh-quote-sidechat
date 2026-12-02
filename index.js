/**
 * Host half of `dsh-quote-sidechat`.
 *
 * A side branch is a plugin-owned discussion thread, not a DSH Session: it is
 * invisible in the task list, the subagent catalog, and every session surface,
 * and deleting it removes it completely. The thread stores only the quoted
 * passage and its own messages; replies stream from the current default model
 * through `ctx.llm.stream` with no tools and no parent-session context.
 */
import { randomUUID } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

/** Services required before the thread routes can be mounted. */
export const inject = ['webServer', 'connection', 'llm', 'agentDefaultModel']

/** Route prefix owning list/create/read/chat/delete. */
export const THREADS_ROUTE = '/quote-sidechat'

const MAX_BODY_BYTES = 256 * 1024
const MAX_PROMPT_CHARS = 32_000
const MAX_MESSAGE_CHARS = 16_000
const MAX_LABEL_CHARS = 80
const MAX_MODEL_MESSAGES = 40
const MAX_OUTPUT_TOKENS = 2_048
const SESSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/
const THREAD_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/
const STORE_VERSION = 1

class ThreadError extends Error {
  /**
   * @param {number} status HTTP status.
   * @param {string} code Stable machine-readable failure key.
   * @param {string} message User-facing message.
   */
  constructor(status, code, message) {
    super(message)
    this.name = 'ThreadError'
    this.status = status
    this.code = code
  }
}

/** Resolve the DSH home directory the same way the launcher does. */
function resolveDshHome() {
  const fromEnv = process.env.DSH_HOME
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') return resolve(fromEnv)
  const profileDir = process.env.DSH_PROFILE_DIR
  if (typeof profileDir === 'string' && profileDir.trim() !== '') return resolve(dirname(profileDir))
  return join(homedir(), '.dsh')
}

function storePath() {
  return join(resolveDshHome(), 'quote-sidechat', 'threads.json')
}

async function loadStore() {
  try {
    const raw = await readFile(storePath(), 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed !== null && typeof parsed === 'object' && parsed.threads !== null && typeof parsed.threads === 'object') {
      return { version: STORE_VERSION, threads: parsed.threads }
    }
  } catch {
    // Absent or unreadable registry: start empty.
  }
  return { version: STORE_VERSION, threads: {} }
}

let writeChain = Promise.resolve()
function saveStore(store) {
  const path = storePath()
  const body = JSON.stringify(store, null, 2)
  writeChain = writeChain.then(async () => {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, body, 'utf8')
  })
  return writeChain
}

function threadOf(store, id) {
  const value = store.threads[id]
  if (value === null || typeof value !== 'object') return undefined
  if (value.id !== id || typeof value.parentSessionId !== 'string') return undefined
  if (!Array.isArray(value.messages)) return undefined
  return {
    id,
    parentSessionId: value.parentSessionId,
    label: typeof value.label === 'string' ? value.label : '',
    system: typeof value.system === 'string' ? value.system : '',
    createdAt: typeof value.createdAt === 'number' ? value.createdAt : 0,
    updatedAt: typeof value.updatedAt === 'number' ? value.updatedAt : 0,
    messages: value.messages.filter(message => message !== null && typeof message === 'object'
      && (message.role === 'user' || message.role === 'assistant')
      && typeof message.text === 'string'),
  }
}

function summaryOf(thread) {
  return { id: thread.id, label: thread.label, createdAt: thread.createdAt, updatedAt: thread.updatedAt }
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new ThreadError(413, 'body-too-large', '请求体过大。')
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new ThreadError(400, 'body-invalid', '请求体不是合法 JSON。')
  }
}

/** Default model route, or fail with an actionable message. */
function defaultSelection(ctx) {
  const selection = ctx.get('agentDefaultModel')?.currentSelection?.()
  if (selection === undefined || selection === null
    || typeof selection.provider !== 'string' || selection.provider === ''
    || typeof selection.model !== 'string' || selection.model === '') {
    throw new ThreadError(503, 'no-model', '没有可用的默认模型，无法在副会话里回复。')
  }
  return selection
}

/** Convert stored messages into a model request history. */
function modelMessages(thread) {
  const kept = thread.messages.length <= MAX_MODEL_MESSAGES
    ? thread.messages
    : [thread.messages[0], ...thread.messages.slice(-(MAX_MODEL_MESSAGES - 1))]
  return kept.map(message => message.role === 'assistant'
    ? {
      id: randomUUID(),
      role: 'assistant',
      content: [{ type: 'text', text: message.text }],
      source: { kind: 'model', provider: message.provider ?? 'unknown', model: message.model ?? 'unknown' },
    }
    : { role: 'user', content: [{ type: 'text', text: message.text }] })
}

async function handleList(ctx, url, res) {
  const parent = url.searchParams.get('parent') ?? ''
  if (!SESSION_ID_PATTERN.test(parent)) throw new ThreadError(400, 'invalid-session', '缺少合法的会话 id。')
  const store = await loadStore()
  const threads = Object.values(store.threads)
    .filter(thread => thread !== null && typeof thread === 'object' && thread.parentSessionId === parent)
    .map(thread => threadOf(store, thread.id))
    .filter(thread => thread !== undefined)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(summaryOf)
  writeJson(res, 200, { ok: true, threads })
}

async function handleCreate(ctx, req, res) {
  const body = await readJsonBody(req)
  const parentSessionId = typeof body.parentSessionId === 'string' ? body.parentSessionId : ''
  if (!SESSION_ID_PATTERN.test(parentSessionId)) throw new ThreadError(400, 'invalid-session', '缺少合法的会话 id。')
  const firstMessage = typeof body.firstMessage === 'string' ? body.firstMessage : ''
  if (firstMessage.trim().length === 0) throw new ThreadError(400, 'empty-message', '缺少讨论内容。')
  if (firstMessage.length > MAX_PROMPT_CHARS) throw new ThreadError(413, 'message-too-large', '引用的内容太长了，请少选一点。')
  const label = (typeof body.label === 'string' ? body.label : '').trim().slice(0, MAX_LABEL_CHARS) || '副会话'
  const system = (typeof body.system === 'string' ? body.system : '').slice(0, 8_000)
  const store = await loadStore()
  const id = randomUUID()
  const now = Date.now()
  store.threads[id] = {
    id,
    parentSessionId,
    label,
    system,
    createdAt: now,
    updatedAt: now,
    messages: [{ role: 'user', text: firstMessage, time: now }],
  }
  await saveStore(store)
  const thread = threadOf(store, id)
  writeJson(res, 200, { ok: true, thread })
}

async function handleRead(ctx, id, res) {
  const store = await loadStore()
  const thread = threadOf(store, id)
  if (thread === undefined) throw new ThreadError(404, 'thread-not-found', '这个副会话不存在，可能已被删除。')
  writeJson(res, 200, { ok: true, thread })
}

async function handleDelete(ctx, id, res) {
  const store = await loadStore()
  if (store.threads[id] === undefined) throw new ThreadError(404, 'thread-not-found', '这个副会话不存在，可能已被删除。')
  delete store.threads[id]
  await saveStore(store)
  writeJson(res, 200, { ok: true })
}

async function handleChat(ctx, id, req, res) {
  const body = await readJsonBody(req)
  const text = typeof body.text === 'string' ? body.text.trim() : ''
  if (body.text !== undefined && typeof body.text !== 'string') throw new ThreadError(400, 'invalid-message', '消息格式不正确。')
  if (text.length > MAX_MESSAGE_CHARS) throw new ThreadError(413, 'message-too-large', '这条消息太长了。')
  const selection = defaultSelection(ctx)
  const store = await loadStore()
  const thread = threadOf(store, id)
  if (thread === undefined) throw new ThreadError(404, 'thread-not-found', '这个副会话不存在，可能已被删除。')
  if (text.length === 0 && thread.messages.length === 0) {
    throw new ThreadError(400, 'empty-message', '没有可回复的内容。')
  }
  if (text.length > 0) {
    const userMessage = { role: 'user', text, time: Date.now() }
    thread.messages.push(userMessage)
    thread.updatedAt = userMessage.time
    store.threads[id] = thread
    await saveStore(store)
  }

  const messages = modelMessages(thread)
  const request = {
    provider: selection.provider,
    model: selection.model,
    messages,
    ...thread.system.length === 0 ? {} : { system: thread.system },
    maxTokens: MAX_OUTPUT_TOKENS,
    ...selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort },
  }

  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive',
    'x-accel-buffering': 'no',
  })
  let clientGone = false
  const send = payload => {
    if (clientGone || res.writableEnded) return
    try {
      res.write(`data: ${JSON.stringify(payload)}\n\n`)
    } catch (error) {
      clientGone = true
    }
  }
  res.on('close', () => {
    clientGone = true
  })
  let accumulated = ''
  let finalText = ''
  let finishKind = null
  let streamError = null
  try {
    for await (const chunk of ctx.llm.stream({ ...request })) {
      if (chunk.type === 'text-delta') {
        accumulated += chunk.text
        send({ type: 'delta', text: chunk.text })
      } else if (chunk.type === 'block-end' && chunk.block !== null && chunk.block.type === 'text') {
        finalText = chunk.block.text
      } else if (chunk.type === 'finish') {
        finishKind = chunk.reason.kind
        if (chunk.reason.kind === 'error') {
          throw new Error(chunk.reason.failure?.message ?? '模型调用失败')
        }
        if (chunk.reason.kind === 'aborted') break
      }
    }
  } catch (error) {
    streamError = error instanceof Error ? error.message : String(error)
    send({ type: 'error', message: streamError })
  }
  const reply = finalText.length > 0 ? finalText : accumulated
  if (reply.length > 0) {
    const assistantMessage = {
      role: 'assistant', text: reply, time: Date.now(),
      provider: selection.provider, model: selection.model,
    }
    try {
      const latest = await loadStore()
      const current = threadOf(latest, id)
      if (current !== undefined) {
        current.messages.push(assistantMessage)
        current.updatedAt = assistantMessage.time
        latest.threads[id] = current
        await saveStore(latest)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      if (ctx.logger?.warn) ctx.logger.warn(`quote-sidechat: could not persist the reply: ${message}`)
    }
    send({ type: 'done', message: assistantMessage })
  } else {
    if (streamError === null) {
      send({
        type: 'error',
        message: finishKind === 'max-tokens'
          ? '模型把输出额度用完在思考上了，没有生成正文，请重试。'
          : '模型没有返回文本，请重试。',
      })
    }
    send({ type: 'done', message: null })
  }
  if (!clientGone && !res.writableEnded) res.end()
}

function writeJson(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(payload))
}


async function handle(ctx, req, res) {
  try {
    const rejection = ctx.connection.requestRejection({ headers: req.headers })
    if (rejection !== undefined) throw new ThreadError(rejection, 'unauthorized', '请求未通过本机连接认证。')
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    const path = url.pathname
    if (path === `${THREADS_ROUTE}/threads`) {
      if (req.method === 'GET') return await handleList(ctx, url, res)
      if (req.method === 'POST') return await handleCreate(ctx, req, res)
      throw new ThreadError(405, 'method-not-allowed', '仅支持 GET、POST。')
    }
    const match = /^\/quote-sidechat\/threads\/([A-Za-z0-9][A-Za-z0-9._-]{0,79})$/.exec(path)
    if (match !== null) {
      const id = match[1]
      if (!THREAD_ID_PATTERN.test(id)) throw new ThreadError(400, 'invalid-thread', '缺少合法的副会话 id。')
      if (req.method === 'GET') return await handleRead(ctx, id, res)
      if (req.method === 'DELETE') return await handleDelete(ctx, id, res)
      throw new ThreadError(405, 'method-not-allowed', '仅支持 GET、DELETE。')
    }
    const chat = /^\/quote-sidechat\/threads\/([A-Za-z0-9][A-Za-z0-9._-]{0,79})\/chat$/.exec(path)
    if (chat !== null && req.method === 'POST') return await handleChat(ctx, chat[1], req, res)
    throw new ThreadError(404, 'not-found', '未知的请求路径。')
  } catch (error) {
    const status = error instanceof ThreadError ? error.status : 500
    const code = error instanceof ThreadError ? error.code : 'internal'
    const message = error instanceof Error ? error.message : String(error)
    if (ctx.logger?.warn) ctx.logger.warn(`quote-sidechat: ${req.method} ${req.url} failed (${code}): ${message}`)
    if (!res.headersSent) writeJson(res, status, { ok: false, code, message })
    else if (!res.writableEnded) res.end()
  }
}

/**
 * Mount the thread routes.
 * @param {import('@deepseek-ai/cordis').Context} ctx Host plugin context.
 */
export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: THREADS_ROUTE,
    handler: (req, res) => { void handle(ctx, req, res) },
  }), 'quote-sidechat: thread routes')
}
