# CodexMonitor Remote Harness Workspaces 设计与验证

## 背景

本次改造基于 CodexMonitor 原有桌面端架构，而不是重写 Web UI。CodexMonitor 的核心优势是已经把 workspace、thread、app-server 子进程、事件路由和会话 UI 串起来；因此 remote-harness 能力应作为一种 workspace 启动模式接入，而不是另起一套前端或后端。

调研依据：

- OpenAI Codex App Server 官方文档：https://developers.openai.com/codex/app-server 。`codex app-server` 默认通过 stdio 传输一行一个 JSON 消息；`--listen ws://...` WebSocket 仍是实验能力。设计上继续复用 CodexMonitor 的 stdio/JSONL 管线。
- OpenAI Codex Remote Connections 官方文档：https://developers.openai.com/codex/remote-connections 。远程连接通过 SSH 在远端启动 `codex app-server`，本地客户端继续作为 UI 和控制端。
- CodexMonitor `REMOTE_BACKEND_POC.md`：https://github.com/Dimillian/CodexMonitor/blob/main/REMOTE_BACKEND_POC.md 。CodexMonitor 本身已经说明 app-server 的请求/响应是 JSONL，并计划支持远程后端；本次实现延续这个方向。
- `/Users/substance/vibe/remote-harness`：实际流程是本机通过 `ssh -R` 暴露本地 SSH，远端用 `sshfs` 挂载本机项目，并通过注入规则要求 Codex 把 build/test/lint/install 等项目命令反向 SSH 回本机执行。

## 目标

用户在首页点击 `Add Workspaces` 时，可以选择两种模式：

- `Local`：保持 CodexMonitor 原有逻辑，选择本地项目目录并启动本地 Codex app-server。
- `Remote harness`：选择本地项目目录，填写远程 Codex 主机和挂载参数；创建 workspace 时在远程服务器启动 `codex app-server`，并把本地项目挂载到远端目录。

最终效果：

- GUI 仍使用 CodexMonitor 原生会话 UI。
- Codex app-server 实际运行在远程服务器。
- 远程 Codex 看到的是远端 sshfs mount 路径。
- 需要项目开发环境的命令通过反向 SSH 在本机执行，远端不需要安装项目依赖、编译工具链或本地数据库。

## UI 设计

新增组件：`src/features/workspaces/components/AddWorkspacePrompt.tsx`。

入口仍然是现有的 `Add Workspaces` 动作，但弹窗升级为 CodexMonitor 风格的暗色 `ModalShell`：

- 顶部标题和说明保持简洁。
- 用 segmented control 切换 `Local` 与 `Remote harness`。
- 本地模式保留多路径输入和目录选择。
- 远程模式展示高密度配置表单：
  - Local project folder
  - Remote SSH target
  - Remote mount path
  - Laptop alias on remote
  - Local SSH user
  - Reverse SSH port
  - Remote Codex binary
  - Remote CODEX_HOME
  - Remote Codex args
  - sshfs options
  - Use Codex bypass approvals and sandbox

视觉验证截图：

- `ref/screenshots/codexmonitor-add-workspace-local-modal.png`
- `ref/screenshots/codexmonitor-add-workspace-remote-harness-modal.png`

## 数据模型

新增类型：

- 前端：`src/types.ts`
  - `RemoteHarnessConfig`
  - `AddRemoteHarnessWorkspaceInput`
  - `WorkspaceSettings.remoteHarness`
- 后端：`src-tauri/src/types.rs`
  - `RemoteHarnessConfig`
  - `AddRemoteHarnessWorkspaceInput`
  - `WorkspaceSettings.remote_harness`

remote-harness workspace 的 `WorkspaceEntry.path` 保存远端挂载路径，保证 Codex app-server 的 `cwd` 与远端进程视角一致；本地项目路径保存在 `settings.remoteHarness.localProjectPath` 中。

## 创建流程

1. 用户点击 `Add Workspaces`。
2. `useWorkspaceDialogs` 打开新增弹窗。
3. 用户选择 `Remote harness` 并填写配置。
4. 前端调用 Tauri 命令 `add_remote_harness_workspace`。
5. 后端校验：
   - 本地项目路径必须存在且是目录。
   - 远程 SSH target 必填。
   - 远程挂载路径必填。
6. 后端创建 `WorkspaceEntry`，把 remote-harness 配置写入 workspace settings。
7. 后端立即尝试启动该 workspace 的 session；只有启动成功才持久化 workspace。
8. 启动失败时不污染 workspace 列表。

## 启动流程

remote-harness workspace 不复用本地 shared session，而是独立启动：

```text
CodexMonitor UI
  -> Tauri backend
  -> ssh -T -R 127.0.0.1:<port>:127.0.0.1:22 <remote-host> "sh -lc <managed-script>"
  -> remote script
     -> 写入远端 ~/.ssh/config 的 managed alias
     -> sshfs <alias>:<local-project> <remote-mount-path>
     -> 写入 remote-harness developer instruction
     -> cd <remote-mount-path>
     -> exec codex ... app-server
  -> CodexMonitor 原 app-server JSONL 管线
```

关键实现：

- `src-tauri/src/backend/app_server.rs`
  - `build_remote_harness_ssh_command`
  - `build_remote_harness_script`
  - `remote_harness_rule`
- `src-tauri/src/shared/workspaces_core/crud_persistence.rs`
  - `add_remote_harness_workspace_core`
- `src-tauri/src/shared/workspaces_core/connect.rs`
  - remote-harness workspace 跳过本地 shared session。

## 注入规则

注入规则通过 `-c developer_instructions=<rule>` 传给远端 Codex app-server。

规则要求：

- 远端只负责读写 sshfs mount 内的文件、搜索、只读 git 查看。
- install/build/test/lint/format/codegen/migration/git commit/git push 等项目命令必须通过反向 SSH 在本机执行。
- 非交互命令使用 `ssh -n <alias> 'cd <local-project> && <command>'`，避免远端 app-server 的 stdin 被内层 SSH 读取。
- 交互式 dev server 使用 `ssh -t`，并按需端口转发。

本次测试发现 `ssh <alias> "npm ..."` 会读取 stdin，导致 app-server initialize JSON 被内层 SSH 消耗。实现已将规则改为 `ssh -n`，E2E 脚本也使用 `ssh -n`。

## 安全与边界

默认模式：

- `-s workspace-write`
- `-c sandbox_workspace_write.network_access=true`
- `-c sandbox_workspace_write.writable_roots=["~/.ssh"]`

可选模式：

- 用户显式勾选 `Use Codex bypass approvals and sandbox` 时追加 `--dangerously-bypass-approvals-and-sandbox`。

远端 SSH config 使用独立 known_hosts：

```ssh-config
Host <alias>
  HostName 127.0.0.1
  Port <reverse-port>
  User <local-ssh-user>
  UserKnownHostsFile ~/.ssh/known_hosts_<alias>
  StrictHostKeyChecking accept-new
  ServerAliveInterval 15
  ServerAliveCountMax 3
```

没有启用 `ControlMaster/ControlPersist`。实测反向端口场景下连接复用会导致命令输出结束但 SSH 不及时退出，容易卡住 app-server 启动前的预检查或项目命令。

## 端到端验证

测试服务器：

- `intellios@168.119.12.251`
- 远端 Codex：`/usr/local/bin/codex`
- 远端版本：`codex-cli 0.135.0`
- 远端测试根目录：`/home/intellios/project-c/test`

测试项目：

- `ref/test/codexmonitor-remote-harness-e2e`
- 零依赖 Node 项目，包含 merge sort、test、lint、build。
- E2E 脚本：`run-app-server-e2e.mjs`

验证结果：

1. 远端环境具备 `codex`、`sshfs`、`fusermount`、`mountpoint`、`findmnt`。
2. 独立反向 SSH 探测通过：服务器可通过 `127.0.0.1:4022` 连回本机 `chenjh@127.0.0.1`。
3. sshfs mount 成功，远端能看到本地测试项目。
4. 项目命令通过反向 SSH 在本机执行：
   - `sort.test.ok host=Chenjh16-MacBook-Pro.local platform=darwin`
   - `lint.ok host=Chenjh16-MacBook-Pro.local platform=darwin`
   - `build.ok host=Chenjh16-MacBook-Pro.local platform=darwin`
5. 远端 `codex app-server` 初始化成功：
   - `userAgent=codex_monitor_e2e/0.135.0`
   - `platformOs=linux`
   - `codexHome=/home/intellios/.codex`
6. E2E 后确认无遗留 sshfs mount，无测试 alias 配置块残留。

## 后续可扩展点

当前实现已覆盖 Coding Agent 主流程。仍可继续增强：

- 将 CodexMonitor 的文件树、文件读取、git 面板按 remote-harness 配置代理到本地项目路径，避免这些 UI 功能直接访问远端 mount path。
- 在 Add Workspace 面板增加“Test connection”按钮，提前验证 SSH、sshfs、本机 SSH 和 Codex app-server。
- 保存多个远程配置 profile，减少重复填写服务器和 alias 参数。
- 在 workspace 列表中给 remote-harness workspace 增加细小状态标识，显示远端主机和挂载路径。
