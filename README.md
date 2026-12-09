<div align="center">

# 🧠 DSA Code Helper

**大学《数据结构》期末上机备考平台 · 桌面独立端 (.exe) · 校园网实时出分考试 · 307 题全量题库 · VS Code 插件**

[![Release](https://img.shields.io/github/v/release/AzenAnn/DSA_Code_Helper?label=Download%20DSA-User.exe&color=2ea44f&logo=windows)](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest)
[![Electron](https://img.shields.io/badge/Desktop-Electron%20%2B%20Monaco%20%2B%20KaTeX-47848F?logo=electron&logoColor=white)](#-三桌面端-exe-快速使用推荐)
[![Problems](https://img.shields.io/badge/Problems-307%20%7C%203070%20Cases-6366f1)](#-五10-大章节与-307-道全量题库总览)
[![Coverage](https://img.shields.io/badge/Syllabus%20Coverage-29%2F29%20(100%25)-2ea44f)](#-五10-大章节与-307-道全量题库总览)
[![C++17](https://img.shields.io/badge/C%2B%2B-17%20(No%20bits%2Fstdc%2B%2B.h)-00599C?logo=cplusplus&logoColor=white)](https://isocpp.org/)

[下载学生端 v3.0.0 .exe](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest) · [核心特性](#-一核心特性) · [系统架构](#-二系统架构) · [307 题总览](#-五10-大章节与-307-道全量题库总览) · [VS Code 插件](#-六vs-code-与命令行模式) · [维护指南](#-七维护者指南)

</div>

---

> **DSA Code Helper v3.0** 现已完整收录《数据结构机试手册练习题单》全部 **304 道洛谷/力扣原题**，全库扩展至 **10 大章节 × 307 道机试题 × 每题 10 个精选数据点（共 3,070 正式测点 + 452 公开样例 = 3,522 组 `.in/.out`）**，全库标程通过 `ds-admin verify` **307/307 (0 Issues)** 严格校验！  
> 学生双击便携版 **`DSA-User-3.0.0-Portable.exe`** 即可离线开刷（内置 VS Code 同款 **Monaco Editor** 与 **KaTeX 数学公式**、自定义输入自测、流式沙箱评测与 10 章无万能头 C++17 必背模板）；连入校园网后自动接收定时考试通知、参与实时出分排名并一键更新题库。

---

## ✨ 一、核心特性

| 模块 | 能力说明 |
| :--- | :--- |
| 📚 **307 题 × 3,070 测点全量题库** | 100% 覆盖《数据结构机试手册》**第 0～9 章全部 304 道原题与 29/29 考纲考点**；每题均配齐 **10 个确定性高质量数据点**（基础/边界/对抗陷阱/性能压测）与原版无万能头必背模板笔记 `notes.md`。 |
| 💻 **学生端独立桌面应用 (`DSA-User.exe`)** | 绿色便携单文件，离线内置 **Monaco Editor** 与 **KaTeX**；集成首页做题统计、**考试通知面板**、10 章题库与模板速查、左右分栏做题工作台、**自定义输入实时测试输出**、历史提交代码回看与深/浅色主题切换。 |
| 🌐 **校园网联机实时出分考试 (IOI 模式)** | 支持局域网 **UDP 自动发现考场** + WebSocket 实时推送通知/广播；**未开考严格防泄题 (HTTP 403)**，开考后服务端多 Worker 并发判题、逐点实时回推得分与排行榜，并支持导出 UTF-8 Excel 成绩表。 |
| 🛡️ **严格适配学校 OJ 规范** | 全库基于 **C++17**（兼容 C / Python），**严禁 `<bits/stdc++.h>` 万能头**，所有模板与标程均按需精确包含标准头文件，`-Wall -Wextra -Werror` 零警告；公开学生端 Release **严格剥离全部 307 题标程答案与管理端代码**。 |
| ⚙️ **三模式沙箱评测与 Win32 内存监控** | 支持 **`stdio`（标准 IO）**、**`function`（核心函数填空 + 自动拼装 Driver）** 与 **`spj`（Special Judge 多解校验）**；支持 TLE 进程树强杀、**Windows 原生 JobObject 峰值内存采集与真 MLE 判定**、OLE 截断、WA 逐行 Diff 与 RE 中文诊断。 |
| 🔄 **读写分离与安全热更新** | `bank/`（题库层）与 `workspace/`（学生作答区）彻底解耦；一键同步最新题库**绝不覆盖已写代码**（模板变更生成 `.new`，下架题目自动归档至 `_archived/`）。 |
| 🧩 **同时保留 CLI 与 VS Code 插件** | 同样支持 VS Code 内 `Ctrl+Shift+B` 一键评测、`F5` 一键断点调试及完整 VS Code 插件体验。 |

---

## 🏗️ 二、系统架构

```mermaid
flowchart TB
    subgraph DESKTOP["桌面双模应用 (Electron + React + Monaco + KaTeX)"]
        USER["DSA-User.exe (学生端 · 公开分发)<br/>首页看板 · 307题库 · 自定义运行 · 考场模式"]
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
├── bank/                         # 【题库与考纲】10 大章节 307 题 (3,070 正式测点) + syllabus.json + exams/
├── packages/
│   ├── core/                     # @dsa/core             扫描、沙箱评测、customRun、Win32 MLE、同步、进度与管理引擎
│   ├── server/                   # @dsa/server           校园网 HTTP/WS 服务端、UDP 发现、IOI 判题队列、去答案打包分发
│   ├── desktop-ui/               # @dsa/desktop-ui       React + Tailwind + 本地 Monaco Editor + KaTeX 前端
│   ├── desktop-electron/         # @dsa/desktop-electron Electron 双端壳（物理隔离 User / Admin 构建配置）
│   ├── cli/                      # @dsa/cli              学生端 ds-judge & 维护端 ds-admin
│   └── vscode-ext/               # @dsa/vscode-ext       VS Code 扩展工程（支持 esbuild 打包 .vsix）
├── scripts/
│   ├── regression-test.js        # 核心引擎 10 项回归测试（AC/WA/CE/TLE/MLE/OLE/RE/SPJ/Sync/Exam）
│   ├── campus-e2e-test.js        # 校园网 7 步全链路 E2E 测试
│   ├── gen-icons.js              # 零依赖生成学生端/管理端专属多尺寸 .ico 图标
│   └── prepare-release.js        # 发布前预处理（学生端严格剥离全部 307 个 editorial/ 标程答案）
└── .vscode/                      # VS Code 零插件评测任务、一键断点调试与插件 F5 配置
```

---

## 🚀 三、桌面端 `.exe` 快速使用（推荐）

### 方式 1：直接下载绿色便携版（免配置 Node.js）
1. 前往本仓库右侧 [**Releases**](https://github.com/AzenAnn/DSA_Code_Helper/releases/latest) 下载 **`DSA-User-3.0.0-Portable.exe`**。
2. 确保本机已安装 C++ 编译器（如 MinGW-w64 / llvm-mingw / Dev-C++ 的 `g++`，软件「环境与连接」页会自动检测）。
3. **双击运行**即可自动初始化全部 10 章 **307 道题**：
   - **单机刷题**：打开任意题目，在右侧编辑器敲代码，按 **`Ctrl + Enter`** 自定义输入自测，按 **`Ctrl + Shift + Enter`** 提交评测查看 10 点逐点状态与 Diff。
   - **参加校园网定时考试**：打开左侧「环境与连接」-> 点击「扫描校园网服务器」（或输入老师公布的 `http://IP:8765`）填写学号姓名连接即可自动接收考试通知与实时出分排名。

> **安全隔离说明**：公开的 GitHub Release **仅提供学生端 `DSA-User-Portable.exe`**，且构建时已严格剔除全部 307 个 `editorial/` 标程答案与管理端代码；管理端产物目录 `release-admin/` 已在 `.gitignore` 中永久屏蔽，仅管理员本机私用。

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

## 📖 五、10 大章节与 307 道全量题库总览

> 每章目录下均配有 `notes.md`（原版无万能头必背代码模板 + 易错点清单），考纲覆盖 **29 / 29（100%）**，全库 **307 / 307 题**（3,070 正式测点 + 452 样例）通过 `ds-admin verify` 零报错验收。

| 章节 | 章节主题 | 核心模板与覆盖题型 | 题数 | 正式测点数 |
| :---: | :--- | :--- | :---: | :---: |
| **Ch 00** | 机试基本功 | 头文件对照、GCD/LCM、快读/EOF、多组输入、`getline`+`stringstream`、建树/读图 | **9** | 90 |
| **Ch 01** | STL 与大模拟 | `vector`/`string`、多关键字排序、`unique`/`lower_bound`、`priority_queue`、`set`/`multiset`、`map`、时间日期解析、事件驱动大模拟、LRU | **73** | 730 |
| **Ch 02** | 线性表 | 顺序表双指针/交替扫描/原地删除/轮转、单链表建表/逆置/合并/去重/判环与入口/区间反转/重排/排序、循环链表、双链表、约瑟夫环、多项式 | **39** | 390 |
| **Ch 03** | 栈和队列 | 顺序栈/最小栈/共享栈、循环队列、括号匹配、进制转换、中缀转后缀与直接求值、验证栈序列、单调栈、汉诺塔/全排列/子集/组合/N 皇后、迷宫 BFS、单调队列 | **37** | 370 |
| **Ch 04** | 字符串 | 顺序串操作、BF/KMP（`next`/`nextval`）、回文串与最长回文子串、反转单词、公共前缀、异位词、游程压缩、高精度加乘、字符串哈希 | **17** | 170 |
| **Ch 05** | 数组和广义表 | 二维地址换算与网格迁移、稀疏矩阵三元组转置/快速转置/加乘、广义表语法解析与深度、矩阵快速幂、螺旋矩阵、矩阵旋转、二维前缀和、鞍点 | **21** | 210 |
| **Ch 06** | 树和二叉树 | 顺序/链式存储、层序与 `#` 先序建树、前中/中后序重构、递归与非递归遍历、之字形层序、对称/完全二叉树、LCA、树直径、线索后继、表达式树、BST 增删查与第 K 小、哈夫曼树 WPL、AVL 四种旋转、多叉树与森林 | **55** | 550 |
| **Ch 07** | 图 | 邻接矩阵/邻接表、DFS/BFS 连通分量、简单路径、判环、二分图染色、并查集、Prim & Kruskal MST、Dijkstra & 堆优化 Dijkstra、Floyd、无权最短路计数、拓扑排序（SPJ）、AOE 关键路径与 DAG DP | **29** | 290 |
| **Ch 08** | 排序 | 冒泡交换数、直接插入/希尔按趟输出、堆建堆与堆排序、二路归并排序与逆序对、基数排序、计数排序、快速选择第 K 大/小、奇偶稳定分组 | **12** | 120 |
| **Ch 09** | 查找 | 顺序查找、折半查找与左右边界、A-B 数对、二分答案（砍树/跳石头/数列分段/木材加工）、实数二分、旋转有序数组、散列表线性探测/链地址与成功/失败 ASL、`unordered_set` | **15** | 150 |
| **合计** | **10 大章节** | **100% 覆盖《数据结构机试手册练习题单》全部 304 原题 + 29/29 考纲考点** | **307** | **3,070** |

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
npm run admin -- new --chapter 02_linear_list --name P40_custom --code P0240 \
  --title "自定义新题" --difficulty medium --mode stdio --kp K02-02

# 2. 自动生成 .in/.out 测试点 & 全量质量门禁校验
npm run admin -- gen-tests --problem 02_linear_list/P40_custom
npm run verify

# 3. 查看考纲知识点覆盖率 & 生成最新 manifest.json
npm run admin -- coverage
npm run admin -- build-manifest --version 3.0.1 --changelog "新增题目"
```

---

<div align="center">
Made for Data Structures Final Exam Preparation · 307 Problems · Good Luck & AC All! 🎯
</div>
