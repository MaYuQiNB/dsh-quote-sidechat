# 引用副会话 / Quote side branches

在 DeepSeek Harness 里划选一段对话文字，把它放进一个**独立的副会话**里讨论：不新开任务、不产生子代理记录，顶部只有一个可展开的「副会话」列表，点开某项才显示那场讨论。

侧边讨论是插件自己的线程：只保存这段引用和该分支自己的消息，所以它不会出现在任务列表、DSH 的子代理目录或会话搜索里；删除就是彻底删除。

## 功能

- **开副会话**：划选文字 → 浮层出现「引用文本」和「开副会话」；后者把这段引用登记成一个独立分支。
- **默认收起**：分支只藏在标题栏右侧的「副会话 N ▾」开关里；点开关才把各个副会话以列表展开，点某一项才在右侧分栏显示讨论，再点同一项收起。
- **互相独立**：每个分支只带自己的历史和这段引用，不带主会话上下文。
- **流式回复**：右侧面板里可以继续追问，回复逐字流式显示；点「停止等待」只停止当前显示，回复仍会在后台完成，重开面板就能看到完整结果。
- **彻底删除**：列表项右侧的 × 两步确认后，线程和面板一起消失。

## 安装

1. 克隆或下载本仓库到本地。
2. 在 DSH 里打开 **Plugins / 插件** → **Add plugin / 添加插件** → 选择本地目录，指向本仓库根目录（含 `package.json`、`cordis.patch.yml`）。
3. 安装并启用 `dsh-quote-sidechat` 一行；如果页面还没加载出插件，刷新一次 DSH 页面。

要求：

- DSH 自带 `@deepseek-ai/dsh-message-quotes`（提供「引用文本」浮层）和右侧分栏（`ui-sidebar-right`，桌面版默认有）。
- 需要配置一个默认模型（插件用当前默认模型回复）。

## 用法

1. 在任意一条消息里划选一段文字。
2. 选区上方浮出两个按钮：
   - **引用文本**：原来的行为，把这段引用插进输入框。
   - **开副会话**：新建一个分支，只把它加进顶部的「副会话」列表；列表和右侧内容都保持收起。
3. 点标题栏右侧的「副会话」开关（带数量）：把各个副会话**以列表展开**。再点一次收起。
4. 点列表里的某个副会话：右侧分栏展开，显示这场讨论（第一次展开时 AI 会自动先回一条）。再点同一项收起。
5. 点列表项右侧的 **×**：出现「删除？/删除/取消」，确认后从列表和右侧面板里彻底消失。

## 限制

- 只支持对话里的**文字**选区；图片、文件附件不会带进分支。
- 分支是**纯讨论**：它不带工具、不读文件、不执行命令，也不会自动带入主会话的上下文；如果讨论需要主会话里的其他信息，需要你自己贴进去。
- 第一次展开分支会自动请求一条回复（一次模型调用），使用当前的默认模型。
- 「开副会话」按钮挂在自带的「引用文本」浮层上：插件以更高优先级替换了这个浮层的渲染（保留原「引用文本」行为），因此依赖 `@deepseek-ai/dsh-message-quotes` 存在。
- 右侧分栏需要当前 profile 有 `ui-sidebar-right`（桌面版默认有）。

## 开发

- 插件是 DSH bundle：`cordis.patch.yml` 插入一行，`index.js` 是 Host 半（线程存储 + `/quote-sidechat` 路由 + 默认模型流式回复），`client.js` 是 Web 端（选区浮层、标题栏开关、右侧讨论面板）。
- 本地改完直接热更新；Host 改动可在 Plugins 里关/开该插件一次以重新加载。

## English

Select conversation text, put it into an isolated side-branch discussion, and keep it out of your task list: no new task, no subagent record. A single collapsible **Branches** toggle sits in the header; click it to expand the list, then click an entry to show that discussion in the right pane.

Branches are plugin-owned threads holding only the quoted passage and their own messages, so they never appear in the task list, DSH's subagent catalog, or session search. Deleting removes them completely.

### Installation

1. Clone or download this repository.
2. In DSH open **Plugins → Add plugin → local directory** and pick the repository root (the folder with `package.json` and `cordis.patch.yml`).
3. Install and enable `dsh-quote-sidechat`; refresh the DSH page if the UI has not picked it up.

Requires the shipped `@deepseek-ai/dsh-message-quotes` surface and the right sidebar (`ui-sidebar-right`, included on desktop), plus a configured default model.

### Usage

1. Select text in any conversation message.
2. Click **Open branch** in the floating surface (next to **Quote text**). This only adds the branch behind the collapsed **Branches** toggle.
3. Click the **Branches N** toggle in the header to expand the branch list; click an entry to show its discussion in the right pane (the first reply is generated automatically). Click the same entry again to hide it.
4. Replies stream into the pane; **Stop waiting** only stops the display, and the reply still completes in the background so reopening the pane shows it.
5. Each list row has a **×** that deletes the branch after a confirmation step.

### Limitations

- Text selections only; images and file attachments are not included.
- Pure discussion: no tools, file access, or commands, and no automatic parent-session context — paste anything else you need.
- The first expansion requests one reply using the current default model.
- The quote action reuses the shipped quote surface (`@deepseek-ai/dsh-message-quotes`) at a higher slot priority; the pane requires the shipped right sidebar.

## License

MIT © MaYuQiNB
