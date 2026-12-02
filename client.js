window.__ModuleLoader__.load({
  id: 'dsh-quote-sidechat',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const NS = 'quoteSidechat'
    const THREADS_ROUTE = '/quote-sidechat/threads'
    const TAB_ID = 'quote-sidechat.thread'
    const TAB_KIND = 'quotethread'
    const RESOURCE_BASE = 'dsh-resource://quotethread/thread/'
    const LABEL_PREFIXES = ['副会话 · ', 'Side branch · ']
    const EMPTY = []

    const zh = {
      'quote.add': '引用文本',
      'branch.add': '开副会话',
      'branch.hint': '在右侧分栏里开一个只讨论这段引用的独立分支',
      'branch.opening': '正在新建…',
      'branch.failed': '新建副会话失败：',
      'branch.labelPrefix': '副会话 · ',
      'header.label': '副会话',
      'header.hint': '显示/隐藏这个分支的讨论',
      'header.delete': '删除这个副会话',
      'header.confirm': '删除？',
      'header.confirmYes': '删除',
      'header.confirmNo': '取消',
      'header.removeFailed': '删除失败：',
      'tab.title': '副会话',
      'pane.loading': '正在加载…',
      'pane.empty': '这个副会话还没有消息。',
      'pane.placeholder': '只聊这段引用…（Enter 发送，Shift+Enter 换行）',
      'pane.send': '发送',
      'pane.sending': '回复中…',
      'pane.stop': '停止等待',
      'pane.failed': '回复失败：',
      'pane.retry': '重试',
      'pane.emptyReply': '模型没有返回内容，请重试。',
      'pane.badResponse': '副会话接口没有返回流式响应（插件可能未加载）',
      'prompt.intro': '下面这段内容是我从主会话里引用出来的，现在放在这个独立副会话里讨论。',
      'prompt.rules': '只围绕上面的引用内容讨论，不要引入主会话或其他副会话里的无关内容。信息不足时直接说明缺少什么。',
      'prompt.ask': '请先概括这段内容的要点，再问我想深入哪一点。',
      'system': '你是一个独立副会话里的讨论助手。用户会给你一段从主会话引用的内容；只围绕这段引用和本副会话的历史讨论，不要引入主会话或其他副会话的内容，也不要假设自己能看到那些内容。信息不足时直接说明缺少什么。',
    }
    const en = {
      'quote.add': 'Quote text',
      'branch.add': 'Open branch',
      'branch.hint': 'Open an isolated branch in the right pane that discusses only this passage',
      'branch.opening': 'Opening…',
      'branch.failed': 'Could not open the branch: ',
      'branch.labelPrefix': 'Side branch · ',
      'header.label': 'Branches',
      'header.hint': 'Show or hide this branch discussion',
      'header.delete': 'Delete this side branch',
      'header.confirm': 'Delete?',
      'header.confirmYes': 'Delete',
      'header.confirmNo': 'Cancel',
      'header.removeFailed': 'Delete failed: ',
      'tab.title': 'Side branch',
      'pane.loading': 'Loading…',
      'pane.empty': 'No messages yet.',
      'pane.placeholder': 'Discuss only this passage… (Enter to send, Shift+Enter for a newline)',
      'pane.send': 'Send',
      'pane.sending': 'Replying…',
      'pane.stop': 'Stop waiting',
      'pane.failed': 'Reply failed: ',
      'pane.retry': 'Retry',
      'pane.emptyReply': 'The model returned no text. Please retry.',
      'pane.badResponse': 'The side-branch API did not return a stream (plugin may not be loaded)',
      'prompt.intro': 'The passage below is quoted from the main session, and now moves into this separate side branch for discussion.',
      'prompt.rules': 'Discuss only the quoted passage above, and do not bring in unrelated content from the main session or other branches. If essential information is missing, say what is missing.',
      'prompt.ask': 'First summarize the key points of the passage, then ask which part I want to explore.',
      'system': 'You are the discussion assistant of an isolated side branch. The user gives you a passage quoted from the main session; discuss only that passage and this branch history. Do not bring in content from the main session or other branches, and do not assume you can see them. If essential information is missing, say what is missing.',
    }

    const CSS = [
      '.qss-row{display:flex;align-items:center;gap:6px;max-width:100%;flex-wrap:wrap}',
      '.qss-action{corner-shape:round;background:var(--dsw-alias-button-floating-fill);--dsw-elevation-stroke-color:var(--dsw-alias-border-l3);box-shadow:var(--dsw-elevation-panel);color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);cursor:pointer;border:none;border-radius:999px;padding:5px 10px;white-space:nowrap}',
      '.qss-action:focus-visible{background:var(--dsw-alias-button-floating-hover)}',
      '@media (hover:hover){.qss-action:hover{background:var(--dsw-alias-button-floating-hover)}}',
      '.qss-action:disabled{opacity:.55;cursor:default}',
      '.qss-side{background:var(--dsw-alias-button-info-fill,var(--dsw-alias-brand-primary,#2f6fed));color:var(--dsw-alias-button-info-label,#fff)}',
      '@media (hover:hover){.qss-side:hover{background:var(--dsw-alias-button-info-fill,var(--dsw-alias-brand-primary,#2f6fed));opacity:.88}}',
      '.qss-error{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-state-error-primary,#d9534f);max-width:240px;line-height:1.4;white-space:normal}',
      '.qss-branches{display:flex;align-items:center;gap:4px;min-width:0;max-width:460px;overflow:hidden}',
      '.qss-branches-label{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-secondary);white-space:nowrap;flex:none}',
      '.qss-group{display:flex;align-items:center;flex:none;min-width:0}',
      '.qss-toggle{display:inline-flex;align-items:center;gap:6px;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14));border:none;border-radius:999px;padding:3px 10px;cursor:pointer;white-space:nowrap;flex:none}',
      '.qss-toggle:hover{background:var(--dsw-alias-button-floating-hover,rgba(127,127,127,.24))}',
      '.qss-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
      '.qss-toggle-label{color:var(--dsw-alias-label-primary)}',
      '.qss-toggle-count{color:var(--dsw-alias-label-secondary);font:var(--dsw-font-xxs-12)}',
      '.qss-toggle-chevron{opacity:.7;font-size:10px;line-height:1}',
      '.qss-menu{position:fixed;z-index:10000;max-height:360px;overflow-y:auto;box-sizing:border-box;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-1));border:1px solid var(--dsw-alias-border-l2);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:4px}',
      '.qss-menu-row{display:flex;align-items:center;gap:2px;border-radius:6px;padding:0 2px}',
      '.qss-menu-row:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14))}',
      '.qss-menu-name{flex:1;min-width:0;text-align:left;background:none;border:none;color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:7px 8px}',
      '.qss-menu-remove{width:22px;height:22px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:none;border-radius:6px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;font-size:13px;padding:0}',
      '.qss-menu-remove:hover{background:var(--dsw-alias-state-error-primary,#d9534f);color:#fff}',
      '.qss-menu-confirm{display:flex;align-items:center;gap:8px;justify-content:flex-end;padding:6px 8px}',
      '.qss-menu-error{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-state-error-primary,#d9534f);padding:6px 8px;white-space:normal}',
      '.qss-chip{display:inline-flex;align-items:center;gap:2px;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14));border:none;border-radius:999px;padding:2px 4px 2px 8px;max-width:190px;flex:none}',
      '.qss-chip-name{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:transparent;border:none;color:inherit;font:inherit;cursor:pointer;padding:0}',
      '.qss-chip-name:hover{text-decoration:underline}',
      '.qss-chip-remove{width:16px;height:16px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;font-size:12px;line-height:1;padding:0}',
      '.qss-chip-remove:hover{background:var(--dsw-alias-state-error-primary,#d9534f);color:#fff}',
      '.qss-confirm{display:inline-flex;align-items:center;gap:4px;flex:none}',
      '.qss-confirm-text{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-state-error-primary,#d9534f);white-space:nowrap}',
      '.qss-confirm-btn{font:var(--dsw-font-xxs-12);border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);border-radius:999px;padding:1px 6px;cursor:pointer}',
      '.qss-confirm-btn.danger{border-color:var(--dsw-alias-state-error-primary,#d9534f);color:var(--dsw-alias-state-error-primary,#d9534f)}',
      '.qss-pane{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary)}',
      '.qss-thread{display:flex;flex-direction:column;height:100%;min-height:0}',
      '.qss-thread-head{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);min-height:20px}',
      '.qss-thread-title{font:var(--dsw-font-xs-13);color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.qss-transcript{flex:1;min-height:0;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}',
      '.qss-msg{display:flex;flex-direction:column}',
      '.qss-msg.user{align-items:flex-end}',
      '.qss-msg.assistant{align-items:flex-start}',
      '.qss-bubble{max-width:92%;border-radius:10px;padding:8px 10px;font:var(--dsw-font-sm-14);line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.qss-msg.user .qss-bubble{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.16))}',
      '.qss-msg.assistant .qss-bubble{background:var(--dsw-alias-bg-layer-1)}',
      '.qss-cursor{opacity:.6}',
      '.qss-pane-error{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-state-error-primary,#d9534f);padding:4px 12px}',
      '.qss-retry{margin-left:6px;border:1px solid currentColor;background:transparent;color:inherit;border-radius:999px;padding:1px 6px;font:inherit;cursor:pointer}',
      '.qss-retry:hover{opacity:.8}',
      '.qss-composer{display:flex;align-items:flex-end;gap:8px;padding:10px 12px;border-top:1px solid var(--dsw-alias-border-l1)}',
      '.qss-input{flex:1;min-height:36px;max-height:160px;resize:vertical;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:var(--dsw-font-sm-14);padding:8px 10px;outline:none}',
      '.qss-input:focus{border-color:var(--dsw-alias-brand-primary)}',
      '.qss-send{height:36px;padding:0 14px;border-radius:10px;border:none;background:var(--dsw-alias-brand-primary,#2f6fed);color:#fff;font:var(--dsw-font-xs-13);cursor:pointer;flex:none}',
      '.qss-send:disabled{opacity:.5;cursor:default}',
      '.qss-stop{height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);font:var(--dsw-font-xs-13);cursor:pointer;flex:none}',
    ].join('\n')

    function quoteBlock(text) {
      return text.split(/\r?\n/u).map(line => line.length === 0 ? '>' : '> ' + line).join('\n')
    }

    function buildFirstMessage(text, t) {
      return [t('prompt.intro'), '', quoteBlock(text), '', t('prompt.rules'), '', t('prompt.ask')].join('\n')
    }

    function snippetOf(text, maxLength) {
      const flat = text.replace(/\s+/gu, ' ').trim()
      return flat.length <= maxLength ? flat : `${flat.slice(0, maxLength - 1)}…`
    }

    function buildLabel(text, t) {
      return t('branch.labelPrefix') + snippetOf(text, 28)
    }

    function threadAddress(threadId, parentSessionId, label) {
      const query = new URLSearchParams({ parent: parentSessionId, label })
      return `${RESOURCE_BASE}${encodeURIComponent(threadId)}?${query}`
    }

    function parseThreadAddress(value) {
      let url
      try {
        url = new URL(value)
      } catch {
        return undefined
      }
      if (url.protocol !== 'dsh-resource:' || url.hostname !== 'quotethread') return undefined
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts.length !== 2 || parts[0] !== 'thread') return undefined
      const parent = url.searchParams.get('parent')
      if (parent === null || parent === '') return undefined
      try {
        return {
          threadId: decodeURIComponent(parts[1]),
          parentSessionId: parent,
          label: url.searchParams.get('label') ?? '',
        }
      } catch {
        return undefined
      }
    }

    function waitAbort(signal) {
      if (signal.aborted) return Promise.resolve()
      return new Promise(resolve => { signal.addEventListener('abort', () => { resolve() }, { once: true }) })
    }

    /** The header entry is the switch: a closed pane opens on this branch; clicking it again hides the pane. */
    function toggleThreadTab(ctx, parentSessionId, thread) {
      const sidebar = ctx.get('sidebarRight')
      if (sidebar === undefined || typeof sidebar.openResource !== 'function') throw new Error('右侧分栏不可用')
      const address = threadAddress(thread.id, parentSessionId, thread.label ?? '')
      let expanded = false
      let activeContent = undefined
      try {
        expanded = sidebar.isExpanded?.() === true
        activeContent = sidebar.active?.()?.contentId
      } catch {
        // Fall back to showing the branch.
      }
      if (expanded && activeContent === address && typeof sidebar.toggleExpanded === 'function') {
        sidebar.toggleExpanded()
        return
      }
      sidebar.openResource(address)
    }

    // Thread registry mirror: the Host file is the source of truth.
    const threadState = new Map()
    const threadListeners = new Set()
    function notifyThreads() {
      for (const listener of threadListeners) listener()
    }
    function subscribeThreads(listener) {
      threadListeners.add(listener)
      return () => { threadListeners.delete(listener) }
    }
    function stateOf(parent) {
      return threadState.get(parent) ?? { threads: EMPTY, loaded: false, loading: false, error: undefined }
    }
    function setStateOf(parent, next) {
      threadState.set(parent, next)
      notifyThreads()
    }
    function useThreadState(parent) {
      return React.useSyncExternalStore(
        subscribeThreads,
        () => stateOf(parent),
        () => stateOf(parent),
      )
    }
    async function ensureThreads(parent) {
      if (parent === undefined) return
      const current = stateOf(parent)
      if (current.loaded || current.loading) return
      setStateOf(parent, { threads: EMPTY, loaded: false, loading: true })
      try {
        const response = await fetch(`${THREADS_ROUTE}?parent=${encodeURIComponent(parent)}`, { headers: { accept: 'application/json' } })
        const payload = await response.json().catch(() => null)
        if (!response.ok || payload === null || payload.ok !== true || !Array.isArray(payload.threads)) {
          throw new Error(payload !== null && typeof payload.message === 'string' ? payload.message : `HTTP ${String(response.status)}`)
        }
        setStateOf(parent, { threads: payload.threads, loaded: true, loading: false })
      } catch (error) {
        setStateOf(parent, { threads: EMPTY, loaded: true, loading: false, error: error instanceof Error ? error.message : String(error) })
      }
    }
    function appendThread(parent, thread) {
      const current = stateOf(parent)
      if (current.threads.some(entry => entry.id === thread.id)) return
      setStateOf(parent, { threads: [...current.threads, thread], loaded: true, loading: false })
    }
    function removeThread(parent, threadId) {
      const current = stateOf(parent)
      setStateOf(parent, { threads: current.threads.filter(entry => entry.id !== threadId), loaded: true, loading: false })
    }
    async function createThread(parentSessionId, text, t) {
      const response = await fetch(THREADS_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          parentSessionId,
          label: buildLabel(text, t),
          system: t('system'),
          firstMessage: buildFirstMessage(text, t),
        }),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok || payload === null || payload.ok !== true || payload.thread === undefined) {
        throw new Error(payload !== null && typeof payload.message === 'string' ? payload.message : `HTTP ${String(response.status)}`)
      }
      const thread = payload.thread
      return { id: thread.id, label: thread.label ?? '', createdAt: thread.createdAt ?? 0, updatedAt: thread.updatedAt ?? 0 }
    }
    async function deleteThread(threadId) {
      const response = await fetch(`${THREADS_ROUTE}/${encodeURIComponent(threadId)}`, { method: 'DELETE' })
      const payload = await response.json().catch(() => null)
      if (!response.ok || payload === null || payload.ok !== true) {
        throw new Error(payload !== null && typeof payload.message === 'string' ? payload.message : `HTTP ${String(response.status)}`)
      }
    }
    async function loadThread(threadId) {
      const response = await fetch(`${THREADS_ROUTE}/${encodeURIComponent(threadId)}`, { headers: { accept: 'application/json' } })
      const payload = await response.json().catch(() => null)
      if (!response.ok || payload === null || payload.ok !== true || payload.thread === undefined) {
        throw new Error(payload !== null && typeof payload.message === 'string' ? payload.message : `HTTP ${String(response.status)}`)
      }
      return payload.thread
    }

    function QuoteActions(props) {
      const {
        ctx, readText, dismiss, clearSelection, inputActions,
        useSession, sessionId, t,
      } = props
      const enabled = useSession(state => !state.removed
        && (state.subagent === null || state.subagent.address.mode === 'continuable'))
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)
      const busyRef = React.useRef(false)
      React.useEffect(() => { if (!enabled) dismiss() }, [enabled, dismiss])
      if (!enabled) return null

      const insertQuote = () => {
        const text = readText()
        if (text === null) { dismiss(); return }
        if (!inputActions.insertQuote(text)) return
        clearSelection()
        dismiss()
      }

      const openBranch = async () => {
        if (busyRef.current) return
        const text = readText()
        if (text === null) { dismiss(); return }
        busyRef.current = true
        setBusy(true)
        setError(null)
        try {
          const thread = await createThread(sessionId, text, t)
          appendThread(sessionId, thread)
          dismiss()
          clearSelection()
        } catch (failure) {
          console.error('[quote-sidechat] could not open the branch:', failure)
          setError(failure instanceof Error && failure.message ? failure.message : String(failure))
        } finally {
          busyRef.current = false
          setBusy(false)
        }
      }

      return h('div', { className: 'qss-row', 'data-quote-sidechat': '' },
        h('button', {
          type: 'button',
          className: 'qss-action',
          'aria-label': t('quote.add'),
          disabled: busy,
          onPointerDown: event => { event.preventDefault() },
          onClick: insertQuote,
        }, t('quote.add')),
        h('button', {
          type: 'button',
          className: 'qss-action qss-side',
          'aria-label': t('branch.add'),
          title: t('branch.hint'),
          disabled: busy,
          onPointerDown: event => { event.preventDefault() },
          onClick: openBranch,
        }, busy ? t('branch.opening') : t('branch.add')),
        error === null ? null : h('span', { className: 'qss-error', role: 'status' },
          t('branch.failed') + error),
      )
    }

    function chipName(label) {
      return LABEL_PREFIXES.reduce((value, prefix) => value.startsWith(prefix) ? value.slice(prefix.length) : value, label)
    }

    function BranchChips(props) {
      const { sessionId, t, openBranch, deleteBranch } = props
      const state = useThreadState(sessionId)
      const [open, setOpen] = React.useState(false)
      const [confirmId, setConfirmId] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [rect, setRect] = React.useState(null)
      const buttonRef = React.useRef(null)
      const menuRef = React.useRef(null)
      React.useEffect(() => { void ensureThreads(sessionId) }, [sessionId])
      React.useEffect(() => {
        if (!open) return
        const onDown = event => {
          if (menuRef.current !== null && menuRef.current.contains(event.target)) return
          if (buttonRef.current !== null && buttonRef.current.contains(event.target)) return
          setOpen(false)
          setConfirmId(null)
        }
        const onKey = event => {
          if (event.key === 'Escape') { setOpen(false); setConfirmId(null) }
        }
        const close = () => { setOpen(false); setConfirmId(null) }
        document.addEventListener('pointerdown', onDown, true)
        document.addEventListener('keydown', onKey)
        window.addEventListener('resize', close)
        window.addEventListener('scroll', close, true)
        return () => {
          document.removeEventListener('pointerdown', onDown, true)
          document.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', close)
          window.removeEventListener('scroll', close, true)
        }
      }, [open])
      if (state.threads.length === 0) {
        return error === null ? null : h('span', { className: 'qss-error', role: 'status' }, t('header.removeFailed') + error)
      }
      const toggle = () => {
        if (open) { setOpen(false); setConfirmId(null); return }
        const node = buttonRef.current
        if (node !== null) {
          const bounds = node.getBoundingClientRect()
          const width = 300
          setRect({
            top: bounds.bottom + 4,
            left: Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8)),
            width,
          })
        }
        setConfirmId(null)
        setOpen(true)
      }
      const menu = open && rect !== null ? ReactDOM.createPortal(
        h('div', {
          ref: menuRef,
          className: 'qss-menu',
          role: 'menu',
          'data-quote-sidechat-menu': '',
          style: { top: rect.top, left: rect.left, width: rect.width },
        },
        error === null ? null : h('div', { className: 'qss-menu-error', role: 'status' }, t('header.removeFailed') + error),
        ...state.threads.map(thread => {
          const label = typeof thread.label === 'string' ? thread.label : ''
          const short = chipName(label)
          if (confirmId === thread.id) {
            return h('div', { key: thread.id, className: 'qss-menu-confirm' },
              h('span', { className: 'qss-confirm-text' }, t('header.confirm')),
              h('button', {
                type: 'button',
                className: 'qss-confirm-btn danger',
                onClick: () => {
                  setConfirmId(null)
                  setError(null)
                  void deleteBranch(thread).catch(failure => {
                    console.error('[quote-sidechat] could not delete the branch:', failure)
                    setError(failure instanceof Error && failure.message ? failure.message : String(failure))
                  })
                },
              }, t('header.confirmYes')),
              h('button', {
                type: 'button',
                className: 'qss-confirm-btn',
                onClick: () => { setConfirmId(null) },
              }, t('header.confirmNo')),
            )
          }
          return h('div', { key: thread.id, className: 'qss-menu-row', role: 'none' },
            h('button', {
              type: 'button',
              className: 'qss-menu-name',
              role: 'menuitem',
              title: label.length === 0 ? t('header.hint') : label,
              onClick: () => {
                setOpen(false)
                try { openBranch(thread) } catch (failure) {
                  console.error('[quote-sidechat] could not open the branch tab:', failure)
                }
              },
            }, short.length === 0 ? label : short),
            h('button', {
              type: 'button',
              className: 'qss-menu-remove',
              'aria-label': t('header.delete'),
              title: t('header.delete'),
              onClick: () => { setConfirmId(thread.id); setError(null) },
            }, '×'),
          )
        }),
        ),
        document.body,
      ) : null
      return h('div', { className: 'qss-group', 'data-quote-sidechat-branches': '' },
        h('button', {
          ref: buttonRef,
          type: 'button',
          className: 'qss-toggle',
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          title: t('header.hint'),
          onClick: toggle,
        },
        h('span', { className: 'qss-toggle-label' }, t('header.label')),
        h('span', { className: 'qss-toggle-count' }, String(state.threads.length)),
        h('span', { className: 'qss-toggle-chevron' }, open ? '▴' : '▾'),
        ),
        menu,
      )
    }

    function ThreadPane(props) {
      const { threadId, parentSessionId, t, closeTab } = props
      const [thread, setThread] = React.useState(null)
      const [loading, setLoading] = React.useState(true)
      const [error, setError] = React.useState(null)
      const [input, setInput] = React.useState('')
      const [reply, setReply] = React.useState('')
      const [sending, setSending] = React.useState(false)
      const abortRef = React.useRef(null)
      const sendingRef = React.useRef(false)
      const autoRef = React.useRef('')
      const scrollerRef = React.useRef(null)

      React.useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError(null)
        setThread(null)
        setReply('')
        loadThread(threadId)
          .then(loaded => { if (!cancelled) { setThread(loaded); setLoading(false) } })
          .catch(failure => {
            if (cancelled) return
            setLoading(false)
            setError(failure instanceof Error ? failure.message : String(failure))
          })
        return () => { cancelled = true }
      }, [threadId])

      React.useEffect(() => {
        const node = scrollerRef.current
        if (node !== null) node.scrollTop = node.scrollHeight
      }, [thread === null ? '' : thread.messages.length, reply, loading])

      const stop = () => {
        if (abortRef.current !== null) {
          abortRef.current.abort()
          abortRef.current = null
        }
      }

      const streamReply = async (addUser, text) => {
        if (sendingRef.current) return
        sendingRef.current = true
        setSending(true)
        setError(null)
        setReply('')
        if (addUser) {
          setThread(current => current === null ? current : {
            ...current,
            messages: [...current.messages, { role: 'user', text, time: Date.now() }],
          })
        }
        const controller = new AbortController()
        abortRef.current = controller
        try {
          const response = await fetch(`${THREADS_ROUTE}/${encodeURIComponent(threadId)}/chat`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ text: addUser ? text : '' }),
            signal: controller.signal,
          })
          if (!response.ok || response.body === null) {
            const payload = await response.json().catch(() => null)
            throw new Error(payload !== null && typeof payload.message === 'string' ? payload.message : `HTTP ${String(response.status)}`)
          }
          const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
          if (!contentType.startsWith('text/event-stream')) {
            const bodyText = await response.text().catch(() => '')
            throw new Error(`${t('pane.badResponse')}（HTTP ${String(response.status)}，${contentType || '—'}）${bodyText.length === 0 ? '' : `：${bodyText.slice(0, 120)}`}`)
          }
          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let assembled = ''
          let receivedReply = false
          for (;;) {
            const chunk = await reader.read()
            if (chunk.done) break
            buffer += decoder.decode(chunk.value, { stream: true })
            for (;;) {
              const index = buffer.indexOf('\n\n')
              if (index === -1) break
              const raw = buffer.slice(0, index)
              buffer = buffer.slice(index + 2)
              if (!raw.startsWith('data: ')) continue
              let payload
              try { payload = JSON.parse(raw.slice(6)) } catch { continue }
              if (payload.type === 'delta' && typeof payload.text === 'string') {
                assembled += payload.text
                setReply(assembled)
              } else if (payload.type === 'error') {
                throw new Error(typeof payload.message === 'string' ? payload.message : '模型调用失败')
              } else if (payload.type === 'done') {
                const finalText = payload.message !== null && typeof payload.message === 'object'
                  && typeof payload.message.text === 'string' ? payload.message.text : assembled
                if (finalText.length > 0) {
                  receivedReply = true
                  setThread(current => current === null ? current : {
                    ...current,
                    messages: [...current.messages, { role: 'assistant', text: finalText, time: Date.now() }],
                  })
                }
                setReply('')
              }
            }
          }
          if (!receivedReply && assembled.length === 0 && !controller.signal.aborted) {
            setError(t('pane.emptyReply'))
          }
        } catch (failure) {
          if (!controller.signal.aborted) {
            setError(failure instanceof Error && failure.message ? failure.message : String(failure))
            setReply('')
          }
        } finally {
          abortRef.current = null
          sendingRef.current = false
          setSending(false)
        }
      }

      // Kick off the first reply for a freshly created thread (its first message is already a user message).
      React.useEffect(() => {
        if (loading || thread === null) return
        const last = thread.messages[thread.messages.length - 1]
        if (last === undefined || last.role !== 'user') return
        const key = `${thread.id}:${thread.messages.length}`
        if (autoRef.current === key) return
        autoRef.current = key
        void streamReply(false, '')
      }, [loading, thread === null ? '' : thread.id, thread === null ? 0 : thread.messages.length])

      const send = () => {
        const text = input.trim()
        if (text.length === 0 || sendingRef.current) return
        setInput('')
        void streamReply(true, text)
      }

      if (loading) {
        return h('div', { className: 'qss-pane' }, h('div', { className: 'qss-pane-error' }, t('pane.loading')))
      }
      if (thread === null) {
        return h('div', { className: 'qss-pane' },
          h('div', { className: 'qss-pane-error' }, error === null ? t('pane.empty') : error),
          h('div', { className: 'qss-composer' },
            h('button', { type: 'button', className: 'qss-send', onClick: () => { closeTab() } }, t('header.confirmNo')),
          ),
        )
      }
      return h('div', { className: 'qss-pane' },
        h('div', { className: 'qss-thread' },
          h('div', { className: 'qss-thread-head' },
            h('span', { className: 'qss-thread-title' }, thread.label ?? t('tab.title')),
          ),
          h('div', { className: 'qss-transcript', ref: scrollerRef, 'data-quote-sidechat-transcript': '' },
            ...thread.messages.map((message, index) => h('div', {
              key: `${String(index)}-${message.role}`,
              className: `qss-msg ${message.role === 'assistant' ? 'assistant' : 'user'}`,
            }, h('div', { className: 'qss-bubble' }, message.text))),
            reply.length === 0 ? null : h('div', { className: 'qss-msg assistant' },
              h('div', { className: 'qss-bubble' }, reply, h('span', { className: 'qss-cursor' }, '▍')),
            ),
          ),
          error === null ? null : h('div', { className: 'qss-pane-error', role: 'status' },
            t('pane.failed') + error,
            thread.messages.length > 0 && thread.messages[thread.messages.length - 1].role === 'user'
              ? h('button', {
                type: 'button',
                className: 'qss-retry',
                onClick: () => { void streamReply(false, '') },
              }, t('pane.retry'))
              : null,
          ),
          h('div', { className: 'qss-composer' },
            h('textarea', {
              className: 'qss-input',
              value: input,
              placeholder: t('pane.placeholder'),
              rows: 2,
              onChange: event => { setInput(event.target.value) },
              onKeyDown: event => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              },
            }),
            sending
              ? h('button', { type: 'button', className: 'qss-stop', onClick: stop }, t('pane.stop'))
              : h('button', { type: 'button', className: 'qss-send', disabled: input.trim().length === 0, onClick: send }, t('pane.send')),
          ),
        ),
      )
    }

    function ThreadTab(props) {
      const { useTabInfo, useResource, t } = props
      const { tab } = useTabInfo()
      const resource = useResource(tab.contentId)
      const address = parseThreadAddress(tab.contentId)
      const state = useThreadState(address === undefined ? undefined : address.parentSessionId)
      React.useEffect(() => {
        if (address === undefined || !state.loaded) return
        if (state.threads.some(thread => thread.id === address.threadId)) return
        try { tab.actions.close() } catch { /* already closed */ }
      }, [state.loaded, state.threads, address === undefined ? '' : address.threadId])
      const value = resource.value
      return h('div', { className: 'qss-pane', 'data-quote-sidechat-pane': '' },
        value === undefined ? null : h(ThreadPane, {
          threadId: value.threadId,
          parentSessionId: value.parentSessionId,
          t,
          closeTab: () => { try { tab.actions.close() } catch { /* ignore */ } },
        }),
      )
    }

    const name = 'quote-sidechat'
    const inject = ['slots', 'locale', 'sessions', 'uiConversation']

    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'quote-sidechat: dictionaries')

      ctx.effect(() => {
        const tag = document.createElement('style')
        tag.dataset.plugin = 'dsh-quote-sidechat'
        tag.dataset.pluginCss = 'dsh-quote-sidechat/text-interaction.css'
        tag.textContent = CSS
        document.head.appendChild(tag)
        return () => { tag.remove() }
      }, 'quote-sidechat: styles')

      // Fallback admission when the shipped quote interaction is absent.
      ctx.effect(() => ctx.uiConversation.interactions.register({
        id: 'quoteSidechat',
        onInteraction(request) {
          if (request.trigger !== 'selection' || request.readText() === null) return
          const binding = ctx.sessions.binding(request.sessionId)
          if (binding === undefined) return
          const session = binding.session.getSnapshot()
          if (session.removed || (session.subagent !== null && session.subagent.address.mode !== 'continuable')) return
          request.open()
        },
      }), 'quote-sidechat: fallback interaction')

      // Same cell as the shipped surface; a lower priority shadows it. Both keys share one renderer.
      ctx.slots.inject('conversation.chat.text-interaction', () => {
        const options = { name: 'conversation.chat.text-interaction', locale: NS }
        const render = props => h(QuoteActions, { ...props, ctx })
        return [
          ctx.slots.register({ ...options, key: 'quote', priority: -1 }, render),
          ctx.slots.register({ ...options, key: 'quoteSidechat' }, render),
        ]
      })

      // Branch chips live in the always-visible utilities band of the session header.
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: 'quote-sidechat.branches',
        order: 10,
        locale: NS,
        inject: sessionId => ({
          openBranch: thread => { toggleThreadTab(ctx, sessionId, thread) },
          deleteBranch: async thread => {
            await deleteThread(thread.id)
            removeThread(sessionId, thread.id)
          },
        }),
      }, BranchChips))

      // Tab type: one resource tab per thread, rendered with this plugin's own pane.
      ctx.inject(['resources', 'sidebarRightTabs'], scope => {
        scope.effect(() => scope.resources.register({
          protocol: 'quotethread',
          async *open(resourceAddress, { signal }) {
            const address = parseThreadAddress(resourceAddress)
            if (address === undefined) throw new Error(`quote-sidechat: invalid thread address "${resourceAddress}"`)
            if (signal.aborted) return
            yield { ok: true, value: address }
            await waitAbort(signal)
          },
        }), 'quote-sidechat: thread resource')
        scope.effect(() => scope.sidebarRightTabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          patterns: [`${RESOURCE_BASE}**`],
          priority: 'extension',
          canOpen: resourceAddress => parseThreadAddress(resourceAddress) !== undefined,
          title: resourceAddress => parseThreadAddress(resourceAddress)?.label || t('tab.title'),
        }), 'quote-sidechat: thread tab type')
      })

      ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: TAB_ID,
        locale: NS,
      }, ThreadTab))
    }

    return { name, inject, apply }
  },
})
