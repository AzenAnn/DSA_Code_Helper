# 模拟考试蓝图目录 (`bank/exams/`)

本目录用于存放**限时独立模拟考试**的蓝图配置文件（`*.json`）。当前版本已完整预留模拟考试引擎 (`ExamService`)、命令行子命令 (`ds-judge exam`) 及 VS Code 扩展入口，尚未内置具体模拟套卷，教师或同学可按本说明随时添加套卷。

---

## 1. 蓝图文件命名与格式规范

每个模拟套卷对应一个 JSON 文件，放置在 `bank/exams/<examId>.json`（例如 `bank/exams/final_mock_01.json`）。

### 字段说明

| 字段 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `id` | `string` | 是 | 模拟考试唯一标识（建议与文件名一致，如 `final_mock_01`） |
| `title` | `string` | 是 | 考试名称（显示在 CLI 与 VS Code 面板） |
| `description` | `string` | 否 | 考试说明、涵盖章节与注意事项 |
| `durationMinutes` | `number` | 是 | 考试限时（单位：分钟，例如 `120`） |
| `allowedLanguages` | `LanguageId[]` | 是 | 允许使用的编程语言列表，取值为 `"cpp"`、`"c"`、`"py"` |
| `questions` | `ExamQuestionRef[]` | 是 | 题目引用数组，每项包含 `problemId`、`weight`、`order` 及可选 `alias` |

### `ExamQuestionRef` 字段说明

| 字段 | 类型 | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `problemId` | `string` | 是 | 题库中已有题目的规范 ID（如 `"01_linear_list/P01_reverse_linked_list"`）或题号 |
| `weight` | `number` | 是 | 本题在整场考试中的分值权重（如 `10`、`15`、`20`） |
| `order` | `number` | 是 | 题目在考卷中的显示顺序（从 `1` 开始） |
| `alias` | `string` | 否 | 考场内显示别名（用于隐藏原题名或章节线索，如 `"Problem_A"`） |

---

## 2. 示例蓝图（8 题 · 120 分钟期末模拟卷）

```json
{
  "id": "final_mock_01",
  "title": "数据结构期末上机全真模拟卷（一）",
  "description": "覆盖线性表、栈队列、二叉树、图论、查找与排序高频考点的 8 题 120 分钟全真限时模拟。",
  "durationMinutes": 120,
  "allowedLanguages": ["cpp", "c"],
  "questions": [
    { "order": 1, "problemId": "01_linear_list/P01_reverse_linked_list", "weight": 10, "alias": "A" },
    { "order": 2, "problemId": "02_stack_queue/P01_valid_parentheses", "weight": 10, "alias": "B" },
    { "order": 3, "problemId": "03_string_array/P01_kmp_matching", "weight": 12, "alias": "C" },
    { "order": 4, "problemId": "04_tree_bst/P01_binary_tree_traversals", "weight": 12, "alias": "D" },
    { "order": 5, "problemId": "04_tree_bst/P03_huffman_wpl", "weight": 14, "alias": "E" },
    { "order": 6, "problemId": "05_graph/P02_dijkstra_shortest_path", "weight": 14, "alias": "F" },
    { "order": 7, "problemId": "06_search_hash/P02_bst_operations", "weight": 14, "alias": "G" },
    { "order": 8, "problemId": "07_sort_heap/P02_top_k_heap", "weight": 14, "alias": "H" }
  ]
}
```

---

## 3. 隔离机制与未来独立窗口考场集成

为保证模拟考试真实、无干扰且不破坏平时章节刷题记录，引擎采用三层隔离设计：

1. **代码目录隔离**：开启考试后，系统会在 `workspace/_exams/<examId>_<sessionId>/` 下初始化独立考场目录，按 `Q01_...`、`Q02_...` 复制题目模板与题面，并自动在代码顶部注入 `@ds-problem: <problemId>` 标记，绝不覆盖 `workspace/<chapter>/...` 下的日常解答。
2. **状态与倒计时持久化**：每场考试会话记录在 `.ds-judge/exams/<sessionId>.json`，保存 `startedAt`、`endsAt`、`status`（`running` / `submitted` / `expired`）及各题提交记录与加权得分。超过 `endsAt` 后自动标记为 `expired` 并禁止继续提交。
3. **独立 VS Code 窗口模式**：在 VS Code 中执行命令 **`DSA: 模拟考试模式 (限时独立训练)`**（`dsaHelper.startExam`）时，插件可直接通过 `vscode.openFolder(..., { forceNewWindow: true })` 在独立新窗口中打开本次考场工作区，后续可无缝叠加顶部倒计时状态栏与考场专注模式（隐藏题解与章节笔记）。

---

## 4. 命令行用法

```bash
# 查看可用模拟考试蓝图
ds-judge exam list

# 开始一场限时模拟考试（生成独立考场工作区）
ds-judge exam start --exam final_mock_01

# 查看当前正在进行的考试倒计时与各题得分状态
ds-judge exam status

# 在考试中提交某道题并记录考试成绩
ds-judge exam submit --file workspace/_exams/<dir>/Q01_A/solution.cpp

# 提前交卷并汇总总分
ds-judge exam finish
```
