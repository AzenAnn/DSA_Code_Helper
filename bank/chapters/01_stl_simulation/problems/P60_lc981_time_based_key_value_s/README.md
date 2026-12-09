# P0160 基于时间的键值存储

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-02`、`K01-01`（`unordered_map`/`map` 防自动插入、`upper_bound` 二分历史版本）
- 原题链接：[力扣 981 基于时间的键值存储](https://leetcode.cn/problems/time-based-key-value-store/)

## 题目描述

请你设计一个基于时间的键值数据结构，该结构可以在不同时间戳存储对应同一个键的多个值，并针对特定时间戳检索键对应的值。

支持以下两种操作：
1. `SET key value timestamp`：存储键 `key`、值 `value` 以及给定的时间戳 `timestamp`。
2. `GET key timestamp`：返回先前调用 `SET` 时，对应键 `key` 且满足 `timestamp_prev <= timestamp` 的**最大** `timestamp_prev` 所关联的值；如果该键从未被存入，或者该键所有已存时间戳都严格大于 `timestamp`，则输出 `NULL`。

保证所有 `SET` 操作中的 `timestamp` **严格递增**。

## 输入格式

第一行包含一个正整数 $q$，表示操作总数。

接下来 $q$ 行，每行给出一条操作指令，格式为以下二者之一：
- `SET key value timestamp`
- `GET key timestamp`

其中 `key` 与 `value` 均为仅含小写英文字母与数字的非空字符串（长度不超过 $20$，绝不会等于 `NULL`），`timestamp` 为正整数。

## 输出格式

对于每条 `GET` 指令，输出一行查询结果（对应的值或 `NULL`）。

## 样例输入 1

```
6
SET foo bar 1
GET foo 1
GET foo 3
SET foo bar2 4
GET foo 4
GET foo 5
```

## 样例输出 1

```
bar
bar
bar2
bar2
```

### 样例解释

- 时刻 1 写入 `(foo, bar)`；
- 查询 `(foo, 1)` 与 `(foo, 3)` 时，不超过给定时间戳的最大写入时刻均为 1，故均返回 `bar`；
- 时刻 4 写入 `(foo, bar2)`；
- 查询 `(foo, 4)` 与 `(foo, 5)` 均命中时刻 4 的 `bar2`。

## 数据范围与提示

- $1 \le q \le 10^5$
- $1 \le \text{timestamp} \le 10^9$
- 所有 `SET` 操作的 `timestamp` 严格递增
- **避免 `map` 的坑**：在 `GET` 查询不存在的键时，务必先用 `find` 判断是否存在，切勿直接 `mp[key]` 导致自动插入空条目污染容器。
