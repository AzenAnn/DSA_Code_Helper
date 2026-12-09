# P0167 设计数字容器系统

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-02`、`K01-03`（`unordered_map` + `set` 双结构联动维护动态最小值）
- 原题链接：[力扣 2349 设计数字容器系统](https://leetcode.cn/problems/design-a-number-container-system/)

## 题目描述

请你设计一个数字容器系统，初始时所有下标位置均为空。系统支持以下两种操作：

1. `CHANGE index number`：在下标 `index` 处填入数字 `number`。如果该下标处原本已经存有数字，则用新数字 `number` **覆盖**原有数字。
2. `FIND number`：返回当前系统中存储了数字 `number` 的**最小下标**；如果系统中当前没有任何下标存储数字 `number`，则返回 `-1`。

## 输入格式

第一行包含一个正整数 $q$，表示操作总数。

接下来 $q$ 行，每行给出一条操作指令：
- `CHANGE index number`
- `FIND number`

## 输出格式

对于每条 `FIND` 指令，输出一行一个整数表示答案（最小下标或 `-1`）。

## 样例输入 1

```
7
FIND 10
CHANGE 2 10
CHANGE 1 10
CHANGE 3 10
CHANGE 5 10
FIND 10
CHANGE 1 20
```

## 样例输出 1

```
-1
1
```

### 样例解释

- 第 1 条 `FIND 10` 时系统为空，输出 `-1`；
- 随后下标 `2, 1, 3, 5` 均填入 `10`，第 2 条 `FIND 10` 返回最小下标 `1`；
- 最后将下标 `1` 改为 `20`（若此后再次 `FIND 10` 将返回 `2`）。

## 数据范围与提示

- $1 \le q \le 10^5$
- $1 \le \text{index}, \text{number} \le 10^9$
- **易错点**：
  1. 覆盖写时，必须先将 `index` 从旧数字对应的有序集合中删除；若旧集合变空，应及时判空或删除对应键；
  2. `FIND` 查询不存在的数字时切勿直接 `mp[number]` 触发自动插入，也不可对空 `set` 解引用 `*s.begin()`。
