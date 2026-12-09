# P0915 设计哈希集合

- 难度：easy
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K09-02`（散列表线性探测与懒删除 / 链地址法）
- 原题链接：[力扣 705 设计哈希集合](https://leetcode.cn/problems/design-hashset/)

## 题目描述

请你**不使用任何内建的哈希表库**（如 `unordered_set`、`set` 等），手动设计并实现一个哈希集合（HashSet），支持以下三种操作：

- `add k`：向哈希集合中插入值 `k`（若 `k` 已存在于集合中，则集合保持不变，不存重复元素）；
- `remove k`：将值 `k` 从哈希集合中删除（若 `k` 不存在则忽略）；
- `contains k`：判断哈希集合中是否存在值 `k`，存在输出 `true`，否则输出 `false`。

## 输入格式

- 第 1 行：一个正整数 $q$，表示操作总数。
- 接下来 $q$ 行：每行给出一条操作指令，格式为以下三者之一：
  - `add k`
  - `remove k`
  - `contains k`

## 输出格式

- 对于每条 `contains k` 操作，输出一行 `true` 或 `false`。`add` 与 `remove` 操作不产生输出。

## 样例输入 1

```text
8
add 1
add 2
contains 1
contains 3
add 2
contains 2
remove 2
contains 2
```

## 样例输出 1

```text
true
false
true
false
```

## 数据范围与提示

- $1 \le q \le 1.5 	imes 10^4$
- $0 \le k \le 10^6$
- **实现提示**：
  - 使用开放定址线性探测法时，与哈希映射同理，需维护 `EMPTY / OCCUPIED / DELETED` 三态；
  - `add k` 遇到 `DELETED` 时应记录首个可用墓碑位并继续向后探测至 `EMPTY` 确认 `k` 未重复存在，再复用该位置插入；否则若同一键被重复插入两次，后续执行一次 `remove k` 后 `contains k` 仍会错误返回 `true`！
  - `remove k` 必须打上 `DELETED` 标记而不能直接置 `EMPTY`，避免截断探测链。
- **OJ 规范**：C++ 代码禁止使用 `<bits/stdc++.h>`，请按需包含 `<iostream>`、`<vector>`、`<string>` 等标准头文件。
