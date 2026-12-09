# P0102 英文文本单词频率统计

- 难度：easy
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-02`（文本切分与大小写归一化、`map` 词频统计、按 value 排序 Top K）

## 题目描述

给定一个正整数 $K$ 以及一段多行英文文本（读到文件末尾 EOF 为止）。文本中可能包含英文字母、数字、空格、换行以及各种标点符号。

本题规定：
- **单词**指文本中连续的英文字母序列（`'A'..'Z'`、`'a'..'z'`），任何非英文字母字符均视为分隔符。例如：`Hello, world!` 切分为 `hello`、`world`；`high-speed` 切分为 `high`、`speed`；`C++17` 切分为 `c`。
- 统计时不区分大小写，所有单词统一转为**小写**。

请你统计每个不同单词出现的次数，并按以下规则排序输出排名前 $K$ 的单词：
1. 按**出现次数降序**；
2. 次数相同时，按**单词字典序升序**。

如果不同单词的总数少于 $K$，则输出全部不同单词；如果整段文本中没有任何有效单词，输出 `EMPTY`。

## 输入格式

第一行包含一个正整数 $K$。

从第二行开始直到文件末尾（EOF）为待统计的英文文本。

## 输出格式

若存在有效单词，输出 $\min(K, M)$ 行（$M$ 为不同单词总数），每行输出 `word count`，用一个空格分隔，行末无多余空格。

若文本中没有任何有效单词，仅输出一行 `EMPTY`。

## 样例输入 1

```
3
To be, or not to be: that is the question!
Be brave, be kind, to-day and to-morrow.
```

## 样例输出 1

```
be 4
to 4
and 1
```

### 样例解释

切分并转小写后，各单词频次为：`be: 4`、`to: 4`、`and: 1`、`brave: 1`、`day: 1`、`is: 1`、`kind: 1`、`morrow: 1`、`not: 1`、`or: 1`、`question: 1`、`that: 1`、`the: 1`。按频次降序、字典序升序排前 3 个是 `be 4`、`to 4`、`and 1`。

## 数据范围与提示

- $1 \le K \le 10^5$
- 输入文本总字符数不超过 $5 \times 10^5$
- **实现提示**：
  - 使用 `map<string, int>`（或 `unordered_map`）计数后，将其拷贝到 `vector<pair<string, int>>` 中再按 `(count DESC, word ASC)` 排序。
  - 遍历字符判断字母时，建议写 `isalpha(static_cast<unsigned char>(c))` 与 `static_cast<char>(tolower(static_cast<unsigned char>(c)))`，并在读完文件末尾时别忘了把最后一个尚未提交的单词计入 `map`。
