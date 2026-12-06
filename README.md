# 玄机阁 · 传统命理文化体验

一个纯前端的命理文化体验站点。提供八字、紫微斗数、西洋星盘、六爻、梅花易数、星座速读六种体系的交互式体验，结果由本地规则生成，历史记录保存在用户浏览器本地，不上传任何个人信息。

本项目由原始的独立 HTML 页面工程化而来：页面逻辑、样式与文案均从原文件无损拆分，功能保持一致，仅新增 Vite 构建体系与规范化工程结构。

**交付形态**：本项目同时支持 Web 部署（第一至八章）与桌面应用（第九章起）。桌面端采用 Electron 封装现有前端，功能与 Web 版完全一致。

---

## 一、环境要求

| 依赖 | 版本要求 | 说明 |
|---|---|---|
| Node.js | ≥ 20.19 或 ≥ 22.12 | 本项目在 Node.js v22.22.2 上完成构建与实测 |
| npm | ≥ 9 | 本项目使用 npm 10.9.7 |

可通过以下命令确认本机环境：

```bash
node -v
npm -v
```

> 项目为纯前端应用，不需要 Java、Maven、Python 或数据库。

---

## 二、快速启动

### 1. 安装依赖（首次运行，或克隆后执行）

```bash
npm install
```

该命令会在项目根目录创建 `node_modules/` 并生成 `package-lock.json`。仅需执行一次；后续若 `package.json` 中的依赖发生变化，重新执行即可。

### 2. 启动开发服务器（开发/调试用）

```bash
npm run dev
```

启动成功后，终端会输出：

```
  VITE v8.3.8  ready in xxx ms

  ➜  Local:   http://127.0.0.1:5173/
```

在浏览器打开 **http://127.0.0.1:5173/** 即可访问。

### 3. 构建与预览生产版本（验收推荐）

```bash
npm run build      # 生成生产产物到 dist/
npm run preview    # 本地预览生产产物
```

`npm run preview` 启动后终端输出：

```
  ➜  Local:   http://127.0.0.1:4173/
```

在浏览器打开 **http://127.0.0.1:4173/** 即可查看与交付产物完全一致的效果。

> **验收建议**：以 `npm run build` + `npm run preview` 的组合进行验收。`dist/` 目录即为可交付的静态站点，内容为零依赖的 HTML/CSS/JS，可直接部署到任意静态托管服务（Nginx、对象存储、GitHub Pages 等）。

---

## 三、终止运行

开发服务器与预览服务器均为**前台进程**，停止方式相同。

**最常用方式：在运行服务的终端中按 `Ctrl + C`**

按下后终端会退出命令提示符状态，服务随即停止。这是标准且推荐的做法。

**验证服务确已停止：**

```bash
# macOS / Linux
lsof -i :5173

# Windows（CMD 或 PowerShell）
netstat -ano | findstr :5173
```

若命令无任何监听（`LISTENING`）输出，说明端口已释放、服务已完全停止。预览服务请将端口号替换为 `4173`。

**如果在后台运行（如使用 `&` 或后台任务）：**

```bash
# macOS / Linux：先查 PID 再终止
lsof -t -i :5173 | xargs kill

# Windows：按端口查 PID 后终止
netstat -ano | findstr :5173
taskkill /PID <上一步查到的PID> /F
```

> 注意：`Ctrl + C` 只影响当前终端中运行的那个服务。若开发服务器与预览服务器同时运行，需要分别在各自终端中停止。

---

## 四、验收清单

按以下顺序操作，可完整验证交付状态：

| 步骤 | 命令/操作 | 预期结果 |
|---|---|---|
| 1 | `node -v` | 输出 ≥ v20.19（本项目实测 v22.22.2） |
| 2 | `npm install` | 依赖安装完成，生成 `node_modules/` |
| 3 | `npm run build` | 输出 `✓ built in ...`，生成 `dist/`，无错误 |
| 4 | `npm run preview` | 终端显示 `http://127.0.0.1:4173/` |
| 5 | 浏览器打开该地址 | 页面正常显示，样式完整 |
| 6 | 点击六种体系卡片 | 介绍面板正常切换，可选中体系 |
| 7 | 填写表单并提交 | 结果卡片正常生成，显示四柱/星曜等指标 |
| 8 | 查看「我的记录」 | 起盘记录出现，可单条删除、可清空 |
| 9 | 终端按 `Ctrl + C` | 服务停止，`4173` 端口释放 |

**构建成功的终端特征**（缺一不可）：

```
vite v8.3.8 building client environment for production...
✓ 8 modules transformed.
dist/index.html                  6.81 kB
dist/assets/index-*.css          9.35 kB
dist/assets/index-*.js          14.08 kB
✓ built in xxxms
```

---

## 五、项目结构

```
Astrology/
├── index.html              # 页面入口，含完整 DOM 结构
├── src/
│   ├── main.js             # 应用入口：DOM 绑定、事件处理、渲染
│   ├── data.js             # 静态数据：体系文案、干支、卦名等常量
│   ├── fortune.js          # 命理规则计算：结果生成逻辑
│   ├── history.js          # 本地历史记录读写（localStorage）
│   └── style.css           # 全部样式（含响应式布局）
├── dist/                   # 生产构建产物（执行 build 后生成，可交付）
├── package.json            # 项目配置与脚本
├── vite.config.js          # Vite 构建配置
├── .gitignore              # 忽略 node_modules/、dist/ 等
├── 玄机阁 · 传统命理文化体验.html   # 原始增强版页面（保留备查，未参与构建）
└── 玄机阁 · 命理文化体验.html       # 原始简版页面（保留备查，未参与构建）
```

**模块依赖关系**：`index.html` → `src/main.js` →（`src/data.js`、`src/fortune.js`、`src/history.js`），样式由 `src/style.css` 提供。两份原始 HTML 仅作存档保留，不参与构建流程。

---

## 六、可用脚本

| 脚本 | 命令 | 用途 |
|---|---|---|
| 开发 | `npm run dev` | 启动热更新开发服务器（端口 5173） |
| 构建 | `npm run build` | 生成生产产物到 `dist/` |
| 预览 | `npm run preview` | 本地预览生产产物（端口 4173） |

端口在 `vite.config.js` 中配置为固定端口（`strictPort: true`）。若端口被占用，服务会报错退出而非自动切换，以避免误连到错误实例。

---

## 七、常见问题

**Q：启动后提示端口被占用（Port 5173 is already in use）**
A：说明已有服务占用该端口。按本文「三、终止运行」找到并停止占用进程，或确认是否已有开发服务器在运行。

**Q：`npm install` 很慢或失败**
A：可切换到国内镜像源后重试：
```bash
npm install --registry=https://registry.npmmirror.com
```

**Q：为什么 `npm install` 会提示 4 个 high severity vulnerabilities？**
A：这是 Vite 构建依赖链中 `picomatch`（经 `fdir`、`tinyglobby` 传递）的 ReDoS 告警（GHSA-fc5q-39xc-vjpf）。经核查：
- 当前安装的 `picomatch@4.0.7` 已是官方最新版本，**无更高版本可升级**；npm 建议的修复方式是降级到 Vite 6.2.7，属于版本回退而非真正修复。
- 该漏洞仅影响构建期的文件匹配逻辑，需要恶意构造的 glob 模式才能触发；本项目构建配置固定，无用户可控输入，攻击面为零。
- 漏洞代码**不进入生产产物**，`dist/` 为纯静态 HTML/CSS/JS。
- 本项目已完成构建与服务实测，功能正常。

因此保留最新稳定版 Vite 8.3.8。若后续官方发布修复版本，执行 `npm update` 即可。此告警不影响交付与验收。

**Q：历史记录会上传到服务器吗？**
A：不会。所有历史记录通过浏览器 `localStorage` 保存在用户本机，项目无任何后端服务或数据上报逻辑。

**Q：可以直接双击 `index.html` 打开吗？**
A：不可以。ES 模块受浏览器同源策略限制，需通过 HTTP 服务访问（即使用 `npm run dev` 或 `npm run preview`）。生产产物 `dist/index.html` 同样需要由静态服务器托管。

---

## 八、交付信息

- **构建状态**：通过（`npm run build`，8 模块，零错误）
- **实测环境**：Node.js v22.22.2 / npm 10.9.7 / Windows
- **实测覆盖**：依赖安装、生产构建、开发服务器启动与访问、生产预览启动与访问、服务终止与端口释放
- **产物位置**：`dist/`

---

## 九、桌面应用交付说明

本章面向桌面端收件人（Windows 11 产品经理、macOS M5 部署工程师、销售与客户）。桌面应用采用 Electron 封装，将 Web 版前端作为本地资源运行，**功能完全一致，数据同样仅存于本机**。

### 9.1 交付物清单与对应收件人

| 收件人 | 平台 | 交付文件 | 获取方式 |
|---|---|---|---|
| 产品经理 | Windows 11 (x64) | `玄机阁-Setup-1.0.0-x64.exe`（约 78 MB） | 本仓库 `release/` 目录，已构建完成 |
| 前线部署工程师 | macOS M5 (arm64) | `玄机阁-1.0.0-arm64.dmg` 与 `.zip` | GitHub Actions 云端构建后下载（见 9.5） |
| 销售 / 客户 | 按各自系统 | 上述两类文件按系统分发 | 同上 |

Windows 另提供免安装版 `release/win-unpacked/玄机阁.exe`（解压即运行，无需安装），适合无管理员权限或需绿色部署的场景。

### 9.2 Windows 安装与运行

**安装步骤：**

1. 双击 `玄机阁-Setup-1.0.0-x64.exe`，启动 NSIS 安装向导；
2. 按提示选择安装目录（默认 `C:\Users\<用户名>\AppData\Local\Programs\玄机阁`，可自定义）；
3. 安装完成后，桌面与开始菜单会出现"玄机阁"快捷方式；
4. 双击快捷方式启动应用。

**启动后的验证要点：**

- 窗口标题显示为"玄机阁 · 传统命理文化体验"；
- 页面显示六种体系卡片，样式完整；
- 起一卦后结果正常生成，「我的记录」中出现记录。

**卸载**：通过 Windows 设置 → 应用 →  installed apps → 玄机阁 → 卸载，或运行安装目录下的 `uninstaller.exe`。卸载默认保留用户数据（`deleteAppDataOnUninstall: false`）。

### 9.3 终止运行（桌面端）

桌面应用为独立 GUI 进程，终止方式：

| 方式 | 操作 |
|---|---|
| 常规 | 点击窗口右上角关闭按钮（X）；macOS 可用 `Cmd + Q` |
| 强制 | Windows：任务管理器 → 进程 → 玄机阁 → 结束任务；macOS：活动监视器 → 强制退出 |
| 命令行 | Windows：`taskkill /F /IM 玄机阁.exe`；macOS：`pkill -f 玄机阁` |

> 注意：macOS 版采用标准桌面惯例——关闭窗口不退出应用（仍驻留 Dock）。如需完全退出请使用 `Cmd + Q`。Windows 版关闭窗口即退出。

### 9.4 未签名安装包的首次运行（重要）

本次交付**未进行代码签名**（无 EV / Apple Developer 证书），因此首次运行会触发系统安全提示。这是正常现象，按以下方式处理：

**Windows 11（SmartScreen 警告）：**

1. 运行安装包时若出现"Windows 已保护你的电脑"，点击"更多信息" → "仍要运行"；
2. 若浏览器下载后提示"这是危险文件"，在下载项中点击"…" → "保留" → 再次打开；
3. 首次运行 exe 时重复上述确认即可，后续不再提示。

**macOS M5（Gatekeeper 拦截）：**

由于应用未签名，直接双击会提示"无法打开，因为来自身份不明的开发者"。二选一处理：

- **方式 A（推荐，单次）**：在 Finder 中右键点击应用 → 选择"打开" → 弹出提示后再点"打开"；此后系统记住例外，可正常双击启动。
- **方式 B（命令行）**：终端执行以下命令清除隔离属性：
  ```bash
  xattr -cr "/Applications/玄机阁.app"
  ```

> 如部署工程师具备 Apple Developer 账号，可后续对应用进行签名与公证（notarization），即可完全消除警告。配置方式见 9.6。

### 9.5 macOS 安装包构建流程（GitHub Actions）

macOS 安装包**无法在 Windows 上生成**——Apple 的 DMG 封装与签名必须在 macOS 环境执行。本项目已配置云端构建工作流，按以下步骤产出：

**前置条件**：你需要一个 GitHub 账号，并将本地仓库推送到 GitHub。

1. 在 GitHub 创建新仓库（建议名称 `xuanji-astrology`，Public 或 Private 均可）；
2. 在本地项目根目录执行：
   ```bash
   git remote add origin https://github.com/<你的用户名>/xuanji-astrology.git
   git push -u origin main
   ```
3. 打开仓库页面 → **Actions** 标签页；
4. 左侧选择 **Build macOS Desktop App** → 右侧点击 **Run workflow** → 确认；
5. 等待约 3–8 分钟，构建完成后点击该次运行记录；
6. 在页面底部 **Artifacts** 区域下载 `xuanji-macos-arm64`（ZIP 包）；
7. 解压后得到 `.dmg` 与 `.zip` 两个文件，即可分发给部署工程师。

**工作流技术说明**：

- 运行器为 `macos-15`（Apple Silicon / arm64 原生），产物为 arm64 架构，兼容 M1/M2/M3/M4/M5 全系芯片；`macos-14` 镜像已于 2026-11-02 退役，请勿再使用该标签；
- 构建脚本位于 `.github/workflows/build-macos.yml`，已配置 `CSC_IDENTITY_AUTO_DISCOVERY=false` 以适配未签名交付；
- 产物为 `.dmg`（拖拽安装）与 `.zip`（便于分发），打包为 Actions 制品 `xuanji-macos-arm64`；
- 制品保留 30 天后自动清理，请及时下载并转存。
- 仓库为 **Private**（保密项目）；GitHub 私有仓库的 macOS 标准运行器按 10 倍分钟计费，Free 计划每月 2000 分钟额度折合约 200 分钟 macOS 构建时间，单次构建约 3–8 分钟。

### 9.6 桌面端本地构建（开发者用）

如需在本机重新构建安装包：

```bash
# 安装依赖（首次）
npm install

# Windows：构建 NSIS 安装包（产物在 release/）
npm run dist:win

# macOS：构建 arm64 DMG（需在 Mac 上执行）
npm run dist:mac

# 开发模式：构建前端并启动 Electron 窗口
npm run electron:dev
```

> **网络提示**：Windows 构建在国内网络下可能需要设置镜像，否则 electron-builder 从 GitHub 下载辅助工具会失败：
> ```bash
> set ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
> npm run dist:win
> ```
> MacOS 上 GitHub 访问通常正常，无需设置。

**已应用的构建配置说明**：

- `win.signAndEditExecutable: false`：跳过 rcedit 步骤。这是为规避国内网络与权限环境下 winCodeSign 工具下载/解压失败而设置；副作用是 exe 不嵌入自定义图标与版本元数据，不影响功能。若后续配置正式签名，需改回 `true`。
- 应用使用自定义协议 `app://` 加载本地资源，而非 `file://`。原因：Vite 产物为 ES 模块，通过 `file://` 加载会被浏览器同源策略阻断；自定义协议已通过实测验证，开发与打包环境均正常。

### 9.7 桌面端实测记录

以下项目均在本机（Windows 11）实际执行并验证通过：

| 验证项 | 结果 |
|---|---|
| Electron 开发模式启动 | 通过，自定义协议加载成功 |
| 页面 DOM 完整性 | 6 个体系卡片、表单、历史区均存在 |
| CSS 加载 | 通过（背景色 `rgb(246, 247, 255)` 与预期一致） |
| 模块脚本执行 | 通过（`todayText` 已注入日期） |
| Windows NSIS 安装包构建 | 通过，`玄机阁-Setup-1.0.0-x64.exe`（78 MB） |
| 打包应用窗口加载 | 通过，窗口标题"玄机阁 · 传统命理文化体验" |
| 应用进程终止 | 通过，进程全部清理 |

> 说明：macOS 安装包因平台限制无法在本机实测，其构建流程已通过 GitHub Actions 配置就绪，需在你的仓库中触发后验证。

### 9.8 版本与升级

当前版本为 **1.0.0**。后续升级时：

1. 修改 `package.json` 中的 `version` 字段；
2. 重新执行 `npm run dist:win` / 触发 macOS 工作流；
3. 新安装包文件名中的版本号会同步更新；
4. 用户覆盖安装即可，本地历史记录（localStorage）会保留（`deleteAppDataOnUninstall: false`）。
