<div align="center">

# 🧠 DSA Code Helper

**大学《数据结构》期末上机备考平台 · 桌面独立端 (.exe) · 校园网实时出分考试 · 离线自动评测 · VS Code 插件**

[![Release](https://img.shields.io/github/v/release/AzenAnn/DSA_Code_Helper?label=Download%20DSA-User.exe&color=2ea44f&logo=windows)](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest)
[![Electron](https://img.shields.io/badge/Desktop-Electron%20%2B%20Monaco%20%2B%20KaTeX-47848F?logo=electron&logoColor=white)](#-三桌面端-exe-快速使用推荐)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![C++17](https://img.shields.io/badge/C%2B%2B-17%20(No%20bits%2Fstdc%2B%2B.h)-00599C?logo=cplusplus&logoColor=white)](https://isocpp.org/)
[![Chapters](https://img.shields.io/badge/Chapters-10%20%7C%2029%20Problems-6366f1)](#-五10-大章节与-29-道核心题库总览)

[下载学生端 .exe](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest) · [核心特性](#-一核心特性) · [系统架构](#-二系统架构) · [题库总览](#-五10-大章节与-29-道核心题库总览) · [VS Code 插件](#-六vs-code-与命令行模式) · [维护指南](#-七维护者指南)

</div>

---

> **DSA Code Helper v2.0** 现已全面升级为 **单机离线刷题 + 校园网联机实时出分考试** 双模桌面平台！  
> 学生双击便携版 **`DSA-User-2.0.0-Portable.exe`** 即可开箱使用（离线内置 VS Code 同款 **Monaco Editor** 与 **KaTeX 数学公式**、自定义输入自测、流式沙箱评测、10 大章节 29 道高频机试题与无万能头 C++17 必背模板）；连入校园网后自动接收定时考试通知、参与实时出分排名并一键更新题库。

---

## ✨ 一、核心特性

| 模块 | 能力说明 |
| :--- | :--- |
| 💻 **学生端独立桌面应用 (`DSA-User.exe`)** | 绿色便携单文件，离线内置 **Monaco Editor** 与 **KaTeX**；集成首页做题统计、**考试通知面板**、10 章题库与模板速查、左右分栏做题工作台、**自定义输入实时测试输出**、历史提交代码回看与深/浅色主题切换。 |
| 🌐 **校园网联机实时出分考试 (IOI 模式)** | 支持局域网 **UDP 自动发现考场** + WebSocket 实时推送通知/广播；**未开考严格防泄题 (HTTP 403)**，开考后服务端多 Worker 并发判题、逐点实时回推得分与排行榜，并支持导出 UTF-8 Excel 成绩表。 |
| 📚 **考点 × 模板 × 题目完整闭环** | 完整对齐《数据结构机试手册》**第 0～9 章共 10 大知识章节、29 个高频考点、29 道核心机试题**；每章内置 `notes.md`（必背模板、复杂度对照、易错点）。 |
| 🛡️ **严格适配学校 OJ 规范** | 全库基于 **C++17**（兼容 C / Python），**严禁 `<bits/stdc++.h>` 万能头**，所有模板与标程均按需精确包含标准头文件，编译零警告；公开学生端 Release **严格剥离全部标程答案与管理端代码**。 |
| ⚙️ **三模式沙箱评测与 Win32 内存监控** | 支持 **`stdio`（标准 IO）**、**`function`（核心函数填空 + 自动拼装 Driver）** 与 **`spj`（Special Judge 多解校验）**；支持 TLE 进程树强杀、**Windows 原生 JobObject 峰值内存采集与真 MLE 判定**、OLE 截断、WA 逐行 Diff 与 RE 中文诊断。 |
| 🔄 **读写分离与安全热更新** | `bank/`（题库层）与 `workspace/`（学生作答区）彻底解耦；一键同步最新题库**绝不覆盖已写代码**（模板变更生成 `.new`，下架题目自动归档至 `_archived/`）。 |
| 🧩 **同时保留 CLI 与 VS Code 插件** | 同样支持 VS Code 内 `Ctrl+Shift+B` 一键评测、`F5` 一键断点调试及完整 VS Code 插件体验。 |

---

## 🏗️ 二、系统架构

```mermaid
flowchart TB
    subgraph DESKTOP["桌面双模应用 (Electron + React + Monaco + KaTeX)"]
        USER["DSA-User.exe (学生端 · 公开分发)<br/>首页看板 · 题库 · 自定义运行 · 考场模式"]
        ADMIN["DSA-Admin.exe (管理端 · 仅管理员私用)<br/>一键开服 · 定时发考试 · 监考导出 · 题库热发布"]
    end

    subgraph SERVER["校园网联机引擎 @dsa/server"]
        HUB["HTTP REST + WebSocket 推送<br/>UDP 局域网自动发现 · IOI 并发判题队列 · 防提前泄题"]
    end

    subgraph VSC["编辑器 & 命令行入口"]
        CLI["CLI: ds-judge / ds-admin"]
        EXT["VS Code 插件 & Tasks/Launch"]
    end

    subgraph CORE["核心引擎层 @dsa/core (Zero Runtime Deps)"]
        ENG["RepoScanner · JudgeEngine(stdio/function/spj/customRun)<br/>Win32 JobObject MLE · SyncManager · ProgressStore · ExamService"]
    end

    USER -- "校园网 LAN (HTTP / WS / UDP)" --> HUB
    ADMIN -- "内嵌启停" --> HUB
    USER & ADMIN & HUB & CLI & EXT --> ENG
```

### Monorepo 目录结构

```text
DSA_Code_Helper/
├── bank/                         # 【题库与考纲】10 大章节 (00_basics ~ 09_search) + syllabus.json + exams/
├── packages/
│   ├── core/                     # @dsa/core             扫描、沙箱评测、customRun、Win32 MLE、同步、进度与管理引擎
│   ├── server/                   # @dsa/server           校园网 HTTP/WS 服务端、UDP 发现、IOI 判题队列、去答案打包分发
│   ├── desktop-ui/               # @dsa/desktop-ui       React + Tailwind + 本地 Monaco Editor + KaTeX 前端
│   ├── desktop-electron/         # @dsa/desktop-electron Electron 双端壳（物理隔离 User / Admin 构建配置）
│   ├── cli/                      # @dsa/cli              学生端 ds-judge & 维护端 ds-admin
│   └── vscode-ext/               # @dsa/vscode-ext       VS Code 扩展工程（支持 esbuild 打包 .vsix）
├── scripts/
│   ├── regression-test.js        # 核心引擎 10 项回归测试（AC/WA/CE/TLE/MLE/OLE/RE/SPJ/Sync/Exam）
│   ├── campus-e2e-test.js        # 校园网 7 步全链路 E2E 测试（customRun/防泄题/IOI并发判题/WS广播/CSV/题库包）
│   ├── gen-icons.js              # 零依赖生成学生端/管理端专属多尺寸 .ico 图标
│   └── prepare-release.js        # 发布前预处理（学生端严格剥离全部 editorial/ 标程答案）
└── .vscode/                      # VS Code 零插件评测任务、一键断点调试与插件 F5 配置
```

---

## 🚀 三、桌面端 `.exe` 快速使用（推荐）

### 方式 1：直接下载绿色便携版（免配置 Node.js）
1. 前往本仓库右侧 [**Releases**](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest) 下载 **`DSA-User-2.0.0-Portable.exe`**。
2. 确保本机已安装 C++ 编译器（如 MinGW-w64 / llvm-mingw / Dev-C++ 的 `g++`，软件「环境与连接」页会自动检测）。
3. **双击运行**即可自动初始化全部 10 章 29 道题：
   - **单机刷题**：打开任意题目，在右侧编辑器敲代码，按 **`Ctrl + Enter`** 自定义输入自测，按 **`Ctrl + Shift + Enter`** 提交评测查看逐点状态与 Diff。
   - **参加校园网定时考试**：打开左侧「环境与连接」-> 点击「扫描校园网服务器」（或输入老师公布的 `http://IP:8765`）填写学号姓名连接即可自动接收考试通知与实时出分排名。

> **安全隔离说明**：公开的 GitHub Release **仅提供学生端 `DSA-User-Portable.exe`**，且构建时已严格剔除全部 `editorial/` 标程答案与管理端代码；管理端产物目录 `release-admin/` 已在 `.gitignore` 中永久屏蔽，仅管理员本机私用。

---

## 🛠️ 四、从源码开发与打包

### 环境要求
- **Node.js** >= 20（推荐 24）
- **C/C++ 编译器**：`g++` / `gcc`（C++17）
- **Python 3**（用于 Python 题型、`spj.py` 与 `gen.py`）

```bash
# 1. 安装依赖并全量编译全部 6 个工作区包
npm install
npm run build:all

# 2. 启动桌面端开发运行（支持同时双开调试）
npm run dev:user
npm run dev:admin

# 3. 打包便携版学生端 .exe（输出至 release-user/，自动剥离全部答案与管理端）
npm run release:user

# 4. 运行自动化回归测试 & 校园网全链路 E2E 测试
npm run test:regression
node scripts/campus-e2e-test.js
```

---

## 📖 五、10 大章节与 29 道核心题库总览

> 每章目录下均配有 `notes.md`（原版无万能头必背代码模板 + 易错点清单），当前考纲覆盖 **28 / 29（97%）**，全库标程通过 `ds-admin verify` 100% 校验。

| 章节 | 章节主题 | 核心模板与考点 | 内置练习题 | 评测模式 |
| :---: | :--- | :--- | :--- | :--- |
| **Ch 00** | 机试基本功 | 常用头文件对照、快读/EOF、多组输入、`getline`+`stringstream`、格式化、建树/读图 | `P0001` 最大公约数与最小公倍数<br>`P0002` 整行不定长整数统计与格式化 | `stdio` |
| **Ch 01** | STL 与大模拟 | 多关键字排序、`unique+erase`、`lower_bound`、`priority_queue`、`map` 统计与安全删除、LRU | `P0101` 学生成绩多关键字排序<br>`P0102` 英文文本词频统计<br>`P0103` LRU 缓存大模拟 | `stdio` |
| **Ch 02** | 线性表 | 顺序表双指针、带头结点单链表建表/增删/逆置/合并、快慢指针判环、约瑟夫环 | `P0201` 单链表原地反转<br>`P0202` 合并两个有序顺序表<br>`P0203` 合并两个递增有序单链表<br>`P0204` 约瑟夫环 | `function` (C++/C)<br>`stdio` |
| **Ch 03** | 栈和队列 | 顺序栈、循环队列（空一格判满）、括号匹配、中缀转后缀/直接求值、迷宫 BFS、单调队列 | `P0301` 括号序列合法性检验<br>`P0302` 中缀表达式直接求值<br>`P0303` 迷宫 BFS 最短步数<br>`P0304` 滑动窗口最大值 | `stdio` |
| **Ch 04** | 字符串 | BF 匹配、KMP（0-based `next`/`nextval`）、`string::find`、中心扩展回文、高精度 | `P0401` KMP 模式匹配与 next 数组<br>`P0402` 最长回文子串 | `stdio` |
| **Ch 05** | 数组和广义表 | 行/列优先地址、对称/三对角矩阵压缩、稀疏矩阵三元组快速转置、广义表深/长度、螺旋矩阵 | `P0501` 稀疏矩阵三元组快速转置<br>`P0502` 顺时针螺旋矩阵输出 | `stdio` |
| **Ch 06** | 树和二叉树 | `#` 先序建树、前中序重构树、非递归遍历、层次遍历、BST 增删、哈夫曼树 WPL、AVL、森林转换 | `P0601` 前序与中序遍历重构二叉树<br>`P0602` 带 `#` 先序建树与多遍历属性<br>`P0603` 二叉排序树插入删除与查找<br>`P0604` 哈夫曼树与 WPL 计算 | `function`<br>`stdio` |
| **Ch 07** | 图 | 邻接矩阵/邻接表、DFS/BFS 连通分量、并查集、Prim、Kruskal、堆优化 Dijkstra、Floyd、拓扑排序 | `P0701` DAG 拓扑排序（任意合法序）<br>`P0702` 最小生成树 Kruskal<br>`P0703` 堆优化 Dijkstra 单源最短路 | `spj` (Python)<br>`stdio` |
| **Ch 08** | 排序 | 直接插入/希尔/快排挖坑法、建大根堆与筛选、堆排序、二路归并逆序对、快速选择 | `P0801` 数组中的第 K 大元素<br>`P0802` 归并排序与逆序对统计<br>`P0803` 大根堆建堆与堆排序 | `stdio` |
| **Ch 09** | 查找 | 哨兵顺序查找、折半查找与左右边界、二分答案、除留余数+线性探测/链地址与成功/失败 ASL | `P0901` 有序数组二分左右边界统计<br>`P0902` 线性探测散列表建表与 ASL 计算 | `stdio` |

---

## 🧩 六、VS Code 与命令行模式

除独立桌面 `.exe` 外，本工程同样保留完整的 VS Code 与命令行刷题体验：

```bash
# 初始化本地 workspace/ 并查看题目列表
npm run sync
npm run judge -- list

# 评测单题 / 查看薄弱考点
npm run judge -- run --problem 02_linear_list/P01_reverse_linked_list --mode all
npm run judge -- report --weak-points
```

- **零插件**：在 VS Code 打开 `workspace/.../solution.cpp`，按 `Ctrl + Shift + B` 一键评测；在左侧运行调试面板选 `DSA: 断点调试当前题目` 按 `F5` 自动编译 `-g` 并重定向样例输入进调试。
- **插件模式**：在运行调试面板选 `DSA: 运行/调试 VS Code 插件` 按 `F5` 体验侧边栏、CodeLens 与 Webview；或运行 `npm run bundle:ext && npm run package:vsix -w @dsa/vscode-ext` 打包 `.vsix`。

---

## 🔧 七、维护者指南

```bash
# 1. 一键生成新题目标准骨架（支持 --mode stdio 或 --mode function）
npm run admin -- new --chapter 02_linear_list --name P05_cycle_entry --code P0205 \
  --title "环形链表入口检测" --difficulty medium --mode function --kp K02-02

# 2. 自动生成 .in/.out 测试点 & 全量质量门禁校验
npm run admin -- gen-tests --problem 02_linear_list/P05_cycle_entry
npm run verify

# 3. 查看考纲知识点覆盖率 & 生成最新 manifest.json
npm run admin -- coverage
npm run admin -- build-manifest --version 2.0.1 --changelog "新增题目"
```

---

<div align="center">
Made for Data Structures Final Exam Preparation · Good Luck & AC All! 🎯
</div>
