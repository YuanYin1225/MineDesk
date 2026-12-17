# 矿境 · 智慧矿山选配上位机

Windows x64 桌面应用，版本 1.0.0。面向销售、产品经理和项目经理，用于现场需求调研、设备适配、分期建设及方案交接。程序可离线运行，覆盖九大系统、205 项选配需求、18 张资料图和一张全矿剖面示意图。

本版用于方案选配与演示，未接入 PLC、OPC、生产实时数据或设备控制接口。示意图与图面标记不能代替实测图纸。

## 快速开始

**现场使用**　收到免安装版后，双击文件名以 `-Portable.exe` 结尾的程序。按 F11 切换全屏，按 F1 查看帮助。参加会议前可先打开一份已保存的 JSON 方案。

**从源码启动**　在 Windows x64 开发机上准备 Git、Node.js 24 x64 和 npm。配置好 GitHub SSH 访问后，在 PowerShell 执行以下命令。

```powershell
git clone git@github.com:YuanYin1225/MineDesk.git
Set-Location .\MineDesk
.\start.bat
```

使用 GitHub 下载的源码 ZIP 时，先完整解压，再在含有 `package.json` 的目录双击 [start.bat](start.bat)。首次运行会安装依赖并准备 Electron。直接执行 [package.bat](package.bat) 即可生成下表中的发布文件。Git 仓库中不包含预编译的 EXE。

开发者可直接查看 [构建与测试](#开发与自动打包)、[工程结构](#工程结构)、[版本管理](#版本管理) 和 [常见问题](#常见问题)。

## 交付给使用者

在 `release` 文件夹选择一种版本。收件人只需要对应的 EXE，无需安装 Node.js、npm 或单独的浏览器。

| 文件 | 适合的用途 |
| --- | --- |
| `MineDesk-1.0.0-win-x64-Portable.exe` | 会议、出差、现场演示。双击运行，启动时会临时解包，首次打开可能要稍等。 |
| `MineDesk-1.0.0-win-x64-Setup.exe` | 固定工作站使用。运行安装向导，选择目录并完成安装。 |
| `SHA256SUMS.txt` | 两个 EXE 的 SHA-256 校验值，供文件交接时复核。 |
| `win-unpacked\MineDesk.exe` | 供本机调试。需保留整个 win-unpacked 文件夹，单独复制里面的 EXE 无法运行。 |

当前构建没有企业代码签名。对外投放前请按所在单位的软件分发流程核验签名要求和资料授权。内置图集及目录保留了原三一方案与党新煤矿建设方案的参考资料。安装包不会自动包含用户保存的项目、最近记录、测试文件或原始 Office 文档。

## 现场操作

1. 填写矿井或项目名称。点击剖面标注或左侧目录进入系统。右侧勾选需求，信息图标可展开原始要求与查验参考。搜索框的「本系统」可切换为「全矿」。
2. 分别选择新增建设、存量改造、接口集成、已有复用或待调研，设置一期、二期或待定。把厂家型号、协议、验收口径和责任人写进备注。需要补充时选择「定制需求」。
3. 通过「图集」查看内置场景，通过「本矿图纸」导入一张不超过 40 MiB 的 PNG、JPEG 或 WebP 图。选择「图上定位」，滚轮缩放、按住拖动、单击放置。每项只保留一个位置，坐标按原图宽高的百分比保存。替换本矿图前请先另存原方案。
4. 选择「保存」生成可继续编辑的 JSON。保存已打开的项目会更新原文件，做分支方案请用「另存为」。「最近项目」最多保留 10 条路径。清除记录不会删除项目文件。
5. 「方案总览」可回看、修改及打印。「方案 PDF」导出 A4 讨论稿。「导出需求清单」生成 Excel 可读的 UTF-8 CSV，包含需求编号、适配方式、建设阶段、备注、来源和图面位置。PDF 和 CSV 是沟通材料，继续编辑请使用 JSON。

**从网页版迁移**　在原 HTML 中点击「保存方案」，在桌面程序中打开下载的 JSON。兼容旧版两段、四段和当前五段数组方案。浏览器与桌面应用使用各自的草稿，不能自动互读。桌面应用重启时恢复本机草稿，重新保存草稿会先询问文件位置，便于保护旧文件。要继续修改原文件，也可以从最近项目中明确打开它。

**项目信息**　正式档案保存在使用者选定的位置。JSON 文件包含沟通内容和导入的本矿图纸，最大 64 MB。转发前请确认受众范围。自动草稿、图片缓存及 `recent-v1.json` 位于当前 Windows 用户的 Electron 应用数据目录，免安装版也会在本机保留记录。上一个草稿可能被新项目替代，重要项目请保存 JSON 并单独备份。

| 快捷键 | 操作 | 快捷键 | 操作 |
| --- | --- | --- | --- |
| Ctrl+N | 新建 | Ctrl+O | 打开本地方案 |
| Ctrl+S | 保存 | Ctrl+Shift+S | 另存为 |
| Ctrl+R | 最近项目 | Ctrl+F | 需求搜索 |
| Ctrl+P | 打开方案总览 | Ctrl+E | 导出 CSV |
| F11 | 切换全屏 | Esc | 关闭弹窗或退出全屏 |
| F1 | 使用帮助 | Alt+F4 | 关闭应用 |

## 开发与自动打包

开发机需具备 Windows x64、x64 Node.js 22.12 或以上版本及 npm。建议使用 Node.js 24。应用锁定 Electron 45.8.1、electron-builder 26.18.0，依赖版本见 `package-lock.json`。首次在干净机器上构建需下载 npm 包、Electron 运行时及必要的 Windows 打包组件。推荐预留至少 3 GB 磁盘空间。

解压完整源码后，在包含本 README 的目录运行脚本。已有 Node.js 和网络连接时，可以直接双击 **package.bat**。脚本会检查工具版本和锁文件、按需执行 npm ci、准备运行时、编译界面、运行单元测试并生成两个 EXE。无需先手工运行 compile.bat。

| 文件 | 功能 |
| --- | --- |
| `compile.bat` | 自动准备依赖，生成 `out` 目录。验证九大系统、205 条目录和 19 张图片，合并前端脚本与样式，生成多分辨率图标，执行单元测试。 |
| `start.bat` | 编译后以开发模式运行桌面应用。 |
| `test.bat` | 编译后启动真实 Electron 窗口，在独立配置目录执行端到端测试。测试过程中会打开和关闭窗口。 |
| `package.bat` | 编译并打包 Windows x64 免安装版和安装版，写入校验文件。 |

在 PowerShell 或自动化构建中可使用以下命令。加 `--no-pause` 后无需按键退出。正常完成返回 0，失败返回非零。

```powershell
.\compile.bat --no-pause
.\test.bat --no-pause
.\package.bat --no-pause
node .\test\smoke.cjs --packaged
Get-FileHash -Algorithm SHA256 .\release\*.exe
Get-Content .\release\SHA256SUMS.txt
```

其中 `--packaged` 测试运行打包生成的 `release\win-unpacked\MineDesk.exe`。测试会验证九大系统切换、图纸定位、保存与另存为、CSV 和 PDF 导出、旧方案兼容、无效文件保护、全屏及重启恢复。真实用户数据不会作为测试输入。

对应 npm 命令为 `npm ci`、`npm run compile`、`npm start`、`npm run smoke` 和 `npm run dist`。推荐优先使用 BAT，脚本会自动处理工作目录和运行时。项目无需全局安装 Electron 或 electron-builder。编译是前端资源与桌面入口的构建，独立 EXE 在打包阶段生成。

## 工程结构

| 位置 | 维护内容 |
| --- | --- |
| `src/main.cjs` | Electron 主进程、单实例窗口、原生对话框、PDF 打印与文件操作。 |
| `src/preload.cjs` | 通过 contextBridge 提供受限的桌面操作接口。渲染进程未开放 Node.js，已启用上下文隔离和沙盒。 |
| `src/documents.cjs` | 项目文件校验、临时文件写入与替换、最近项目索引。 |
| `src/ui/desktop.js`、`desktop.css` | 桌面工具栏、快捷键、文档状态和打印版式。 |
| `src/ui/目录.json`、`短标题.txt`、`基础数据.js` | 自评表 201 条基本要求及 4 项专项需求。更新目录时保持原工作表行号和已有键，变更数量时同步更新编译检查与测试。 |
| `src/ui/场景.js`、`assets/` | 参考图、点击区域和定位标记。更换图片时应复核坐标。 |
| `scripts/` | BAT 公用入口、运行时检查、编译、图标和打包脚本。 |
| `test/`、`test-results/` | 测试源码与本机测试输出。测试通过模拟文件对话框选择，实际读写临时文件。 |
| `out/`、`release/` | 可重新生成的编译结果与发布产物。请不要在这两个目录保存个人项目。 |

工程采用 [Electron 多进程模型](https://www.electronjs.org/docs/latest/tutorial/process-model)，原生文件及窗口操作由主进程管理。渲染层通过限定的 IPC 接口请求操作。进一步维护可参阅 [Electron 安全指南](https://www.electronjs.org/docs/latest/tutorial/security) 和 [electron-builder 的 NSIS 配置](https://www.electron.build/nsis/)。

## 版本管理

工程根目录是 `MineDesk/`。源码、内置图集、依赖锁文件、构建脚本和自动化测试共同构成可重建的项目。修改依赖时请同时更新 `package.json` 和 `package-lock.json`。

| 文件类型 | 管理方式 |
| --- | --- |
| `src/`、`scripts/`、`test/`、根目录 BAT、[运行时说明](build/README.md) | 随代码提交。更换内置图片前请核对其使用范围。 |
| `node_modules/`、`build/*.zip`、`out/`、`release/`、`test-results/` | 由 [.gitignore](.gitignore) 排除。需要分发安装程序时，单独交付 EXE 和校验值。 |
| 客户方案、图纸和沟通记录 | 建议保存在工程外。如需在工程内临时存放，请使用已忽略的 `local-projects/` 和 `exports/`。其他目录中的普通 JSON 和图片仍可能被 Git 跟踪。 |

提交前在工程根目录核对暂存内容。以下最后一条命令正常情况下没有输出。

```powershell
git status --short
git diff --cached --stat
git diff --cached --check
git ls-files -- node_modules out release test-results "build/*.zip"
```

## 常见问题

- **第一次下载慢**　脚本优先复用本机依赖。若运行时下载受限，可把对应版本的官方 ZIP 放在 `build/electron-v45.8.1-win32-x64.zip`。构建会依据锁定的 Electron npm 包所附校验值核对 SHA-256。不要重命名其他版本的 ZIP。
- **打包组件缺失**　允许构建机访问 npm、Electron 和 electron-builder 发布源。脚本可复用本机 electron-builder 缓存。完全离线构建前请先在同一 Windows 用户下成功运行一次完整打包，保留依赖和缓存。
- **文件正被使用**　退出运行中的调试版并关闭占用输出文件的程序后重试。打包脚本对 Windows 资源写入的临时占用执行有限次重试，持续失败会停止。
- **内存不足**　构建默认压缩等级为 3。低内存设备可在 PowerShell 设置 `$env:ELECTRON_BUILDER_COMPRESSION_LEVEL='1'` 后重新运行打包，生成的文件可能更大。
- **升级发布**　调整 `package.json` 版本并同步锁文件，重新测试、打包并核对校验值。Windows 资源重试逻辑引用了锁定版本的 app-builder-lib 接口，升级打包工具时须复测。脚本不会上传文件或自动发布。
