<div align="center">

# 🧠 DSA Code Helper

**大学《数据结构》期末上机备考系统 · 本地自动评测 · 考点模板库 · VS Code 一体化插件**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![C++17](https://img.shields.io/badge/C%2B%2B-17%20(No%20bits%2Fstdc%2B%2B.h)-00599C?logo=cplusplus&logoColor=white)](https://isocpp.org/)
[![VS Code Extension](https://img.shields.io/badge/VS%20Code-Extension%20Ready-007ACC?logo=visualstudiocode&logoColor=white)](./packages/vscode-ext)
[![Chapters](https://img.shields.io/badge/Chapters-10%20%7C%2029%20Problems-2ea44f)](#-四10-大章节与-29-道核心题库总览)
[![Zero Deps](https://img.shields.io/badge/Core%20Runtime-Zero%20Deps-orange)](#-二系统架构)

[快速开始](#-三快速开始) · [核心特性](#-一核心特性) · [题库总览](#-四10-大章节与-29-道核心题库总览) · [VS Code 插件](#-五vs-code-使用与插件体验) · [维护与录题](#-六维护者指南增删题目与校验) · [路线图](#-七后续规划)

</div>

---

> **DSA Code Helper** 是一套专为大学《数据结构》期末上机考试设计的本地化训练工程。  
> 集 **章节考点笔记、无万能头 C++17 必背模板、离线沙箱自动评测（含 Windows 峰值内存 MLE 监测）、一键断点调试、读写分离安全同步** 与 **VS Code 插件** 于一体，打开编辑器即可专注刷题。

---

## ✨ 一、核心特性

| 模块 | 能力说明 |
| :--- | :--- |
| 📚 **考点 × 模板 × 题目闭环** | 完整覆盖 **第 0～9 章共 10 大知识章节、29 个高频考纲考点、29 道核心机试题**；每章内置 `notes.md`（考点清单、必背代码模板、复杂度对比、易错点）。 |
| 🛡️ **严格适配学校 OJ 规范** | 全库基于 **C++17**（支持 C / Python），**严禁 `<bits/stdc++.h>` 万能头**，所有模板与标程均按需精确包含标准头文件，编译零警告。 |
| ⚙️ **三模式离线沙箱评测** | 支持 **`stdio`（标准 IO）**、**`function`（核心函数填空 + 自动拼装 Driver）** 与 **`spj`（Special Judge 多解校验，如拓扑排序）**。 |
| 📊 **跨平台资源监控与中文诊断** | 支持 **TLE 进程树强杀**、**Windows 原生 JobObject 峰值内存采集与真 MLE 判定**、**OLE 输出截断**、**WA 逐行 Diff** 以及 **RE 段错误/栈溢出/除零中文提示**。 |
| 🔄 **读写分离与安全热更新** | `bank/`（只读题库）与 `workspace/`（学生答题区）彻底解耦；随时增删题目文件夹一键同步，**绝不覆盖已写代码**（模板变更生成 `.new`，下架题目自动归档至 `_archived/`）。 |
| 🧩 **零插件 & VS Code 插件双模式** | 零配置支持 `Ctrl+Shift+B` 一键评测与 `F5` 一键断点调试；同时内置完整的 VS Code 插件（侧边栏章节树、顶部 CodeLens、实时 Diff 与薄弱考点 Webview 看板），支持 `esbuild` 单文件打包 `.vsix`。 |
| ⏱️ **限时模拟考架构预留** | 已预留 `bank/exams/`、`IExamService`、`ds-judge exam` 与插件入口，后续可直接扩展独立窗口的限时整卷模拟训练（如 120 分钟 8 题）。 |

---

## 🏗️ 二、系统架构

项目采用 **数据层 / 核心引擎层 / 交互层** 三层解耦的 TypeScript Monorepo 架构，核心运行时零外部依赖：

```mermaid
flowchart TB
    subgraph UI["交互层 Presentation"]
        CLI["CLI 工具<br/>ds-judge / ds-admin"]
        TASKS["零插件集成<br/>.vscode/tasks.json & launch.json"]
        EXT["VS Code 插件<br/>侧边栏树 · CodeLens · Webview"]
    end

    subgraph CORE["核心引擎层 @dsa/core (Zero Runtime Deps)"]
        SCAN["RepoScanner<br/>动态发现章节/题目/考点"]
        JUDGE["JudgeEngine & Sandbox<br/>stdio / function / SPJ / Win32 MLE"]
        SYNC["SyncManager<br/>安全读写分离增量同步"]
        PROG["ProgressStore & ExamService<br/>进度统计 · 薄弱考点 · 模考预留"]
    end

    subgraph DATA["本地目录层"]
        BANK["bank/ (只读题库)<br/>syllabus · notes · templates · tests"]
        WS["workspace/ (学生作答区)<br/>永不覆写 · 删题自动归档"]
        STATE[".ds-judge/<br/>config · progress · build_cache"]
    end

    CLI & TASKS & EXT --> CORE
    CORE --> BANK & WS & STATE
```

### 目录结构

```text
DSA_Code_Helper/
├── bank/                         # 【只读题库】按 10 个章节组织，支持直接增删题目文件夹
│   ├── syllabus.json             # 10 章 29 考点完整考纲（权重、标签、常见踩坑）
│   ├── manifest.json             # 自动生成的题库版本与 SHA-256 指纹清单
│   ├── exams/                    # 【预留】限时模拟考试套卷蓝图目录
│   └── chapters/                 # 00_basics ~ 09_search（每章含 chapter.json / notes.md / problems/）
├── workspace/                    # 【学生作答区】首次运行 `npm run sync` 自动生成（已加入 .gitignore）
├── packages/
│   ├── core/                     # @dsa/core       核心扫描、评测、沙箱、同步、进度与管理引擎
│   ├── cli/                      # @dsa/cli        学生端 ds-judge & 维护端 ds-admin
│   └── vscode-ext/               # @dsa/vscode-ext VS Code 插件（支持 esbuild 打包 .vsix）
├── scripts/
│   └── regression-test.js        # 核心引擎 10 项端到端回归测试（AC/WA/CE/TLE/MLE/OLE/RE/SPJ/Sync/Exam）
├── .ds-judge/config.json         # 默认语言、编译器参数与题库同步源配置
└── .vscode/                      # 开箱即用的评测任务、C++ 一键断点调试与插件 F5 启动配置
```

---

## 🚀 三、快速开始

### 环境要求
- **Node.js** >= 18（推荐 20 / 24）
- **C/C++ 编译器**：`g++` / `gcc`（支持 C++17，如 MinGW-w64 / llvm-mingw / GCC / Clang）
- **Python 3**（用于 Python 题型、`spj.py` 多解校验与 `gen.py` 造数据）

### 3 步开始刷题

```bash
# 1. 安装开发依赖并编译整个工作区（core + cli + vscode-ext）
npm install
npm run build

# 2. 初始化本地学生作答区 workspace/（自动拷贝各题初始代码模板）
npm run sync

# 3. 查看章节题库与进度
npm run judge -- list
```

完成后，在 VS Code 中打开 `workspace/` 下的任意题目文件（如 `workspace/02_linear_list/P01_reverse_linked_list/solution.cpp`）：
- 编写代码后直接按 **`Ctrl + Shift + B`**（macOS: `Cmd + Shift + B`），即可一键编译并评测全部测试点！
- 或在终端运行：
  ```bash
  # 评测指定题目全部测试点
  npm run judge -- run --problem 02_linear_list/P01_reverse_linked_list --mode all

  # 仅运行公开样例
  npm run judge -- run --problem 02_linear_list/P01_reverse_linked_list --mode samples

  # 查看薄弱考点诊断报告
  npm run judge -- report --weak-points
  ```

---

## 📖 四、10 大章节与 29 道核心题库总览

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

## 🧩 五、VS Code 使用与插件体验

### 方式 A：零插件直接刷题
- **一键全量评测**：打开 `workspace/.../solution.cpp`，按 `Ctrl + Shift + B`。
- **更多快捷任务**：`Ctrl + Shift + P` -> `Tasks: Run Task`：
  - `DSA: 仅运行公开样例`
  - `DSA: 一键更新最新题库`
  - `DSA: 查看考点薄弱报告`
  - `DSA: 准备当前题目断点调试 (编译 -g)`
- **一键断点调试 C++**：打开题目代码并打好断点，在左侧 **运行和调试**（`Ctrl + Shift + D`）选择 **`DSA: 断点调试当前题目 (自动重定向样例输入)`** 按 `F5`，系统会自动以 `-g -O0` 编译（含 `function` 题 Driver 自动拼接）并重定向 `tests/samples/01.in` 进入调试。

### 方式 B：启动 / 打包 VS Code 插件
1. **立即体验（Extension Development Host）**：在左侧运行调试面板选择 **`DSA: 运行/调试 VS Code 插件`** 后按 **`F5`**，即可在新窗口中体验：
   - 左侧 **「数据结构上机」** 活动栏：按章节浏览考点笔记（Markdown 预览）与题目状态图标（AC / WA / 未做）。
   - 编辑器顶部 **CodeLens 悬浮操作栏**：`▶ 运行样例` | `✔ 提交评测` | `📖 查看题面` | `↺ 重置模板`。
   - **Webview 可视化面板**：题面展示、流式实时评测表格与左右对照 WA Diff、期末薄弱考点看板。
   - 底部状态栏：实时 AC 进度统计与一键更新题库按钮。
2. **独立打包 `.vsix` 安装**：
   ```bash
   # 使用 esbuild 将扩展与 @dsa/core 打包为单文件 dist/extension.js
   npm run bundle:ext

   # 打包生成可分发的 .vsix 安装包
   npm run package:vsix -w @dsa/vscode-ext
   ```

---

## 🛠️ 六、维护者指南：增删题目与校验

### 常用维护命令（`ds-admin`）

```bash
# 1. 一键生成新题目标准骨架（支持 --mode stdio 或 --mode function）
npm run admin -- new --chapter 02_linear_list --name P05_cycle_entry --code P0205 \
  --title "环形链表入口检测" --difficulty medium --mode function --kp K02-02

# 2. 写好 editorial/gen.py 与 editorial/std.cpp 后自动批量生成 .in/.out 数据点
npm run admin -- gen-tests --problem 02_linear_list/P05_cycle_entry

# 3. 质量门禁：全量校验所有题目的 Schema、测试点与标程 100% AC
npm run verify

# 4. 查看考纲知识点覆盖率，定位尚未配题的考点
npm run admin -- coverage

# 5. 重新生成 bank/manifest.json 版本指纹清单并同步到 workspace/
npm run admin -- build-manifest --version 2.0.1 --changelog "新增环形链表入口检测题"
npm run sync

# 6. 导出学生发行版题库（自动剔除全部 editorial/ 标程与题解，防剧透）
npm run admin -- export-student --out ./dist-student-bank
```

> **直接增删文件夹即生效**：在 `bank/chapters/<章节>/problems/` 下新增或删除符合规范的题目文件夹，执行 `npm run sync` 即可自动完成更新与安全归档。

### 运行自动化回归测试

```bash
npm run test:regression
```
覆盖 `AC`、`WA (Diff)`、`CE`、`TLE`、`MLE (Windows PeakWorkingSetSize)`、`OLE`、`RE (中文诊断)`、`float_eps`、模板 `.new` 冲突保护以及 `ExamService` 全生命周期 10 项核心测试。

---

## 🗺️ 七、后续规划

- [x] 10 大章节考纲、无万能头模板笔记与 29 道高频核心机试题
- [x] 跨平台离线沙箱评测引擎（含 `stdio` / `function` / `spj` 与 Windows 真 MLE 监测）
- [x] `bank/` vs `workspace/` 读写分离安全同步与管理员出题工具链
- [x] VS Code 插件完整实现与 `esbuild` 单文件打包配置
- [x] `exam` 限时模拟考试引擎接口与会话存储预留
- [ ] **独立窗口限时模拟考试模式**：支持在隔离窗口中限时完成整场模拟卷（如 120 分钟 8 题），统一计分与赛后复盘
- [ ] **GitHub Actions 自动发布流**：Push 后自动跑 `verify` 与回归测试，并自动发布不含 `editorial/` 的学生端题库包
- [ ] **题面 Webview 本地 KaTeX 数学公式渲染**

---

<div align="center">
Made for Data Structures Final Exam Preparation · Good Luck & AC All! 🎯
</div>
