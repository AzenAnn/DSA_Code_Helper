# P0130 在排序数组中查找元素的第一个和最后一个位置

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-01`、`K09-01`（`lower_bound` 与 `upper_bound` 求左右边界）
- 来源：[力扣 34 在排序数组中查找元素的第一个和最后一个位置](https://leetcode.cn/problems/find-first-and-last-position-of-element-in-sorted-array/)

## 题目描述

给你一个按照**非递减顺序**排列的整数数组 `nums`（长度为 $n$，下标从 `0` 开始），和一个目标值 `target`。

请你找出给定目标值在数组中的**开始位置**和**结束位置**（均为 `0-based` 下标）。如果数组中不存在目标值 `target`，则输出 `-1 -1`。

你必须设计并实现时间复杂度为 $O(\log n)$ 的查找算法。

## 输入格式

第一行包含两个整数 $n$ 和 $\text{target}$，用空格隔开。

若 $n > 0$，第二行包含 $n$ 个用空格隔开的非递减整数 $\text{nums}[0], \dots, \text{nums}[n-1]$；若 $n = 0$，则数组为空，无第二行数字。

## 输出格式

输出一行两个用空格隔开的整数 `first last`，表示目标值第一次与最后一次出现的 `0-based` 下标；若不存在则输出 `-1 -1`。

## 样例输入 1

```
6 8
5 7 7 8 8 10
```

## 样例输出 1

```
3 4
```

## 样例输入 2

```
6 6
5 7 7 8 8 10
```

## 样例输出 2

```
-1 -1
```

## 样例输入 3

```
0 0
```

## 样例输出 3

```
-1 -1
```

## 数据范围与提示

- $0 \le n \le 10^5$
- $-10^9 \le 	ext{nums}[i], 	ext{target} \le 10^9$
- `nums` 是一个非递减数组
- **标准做法**：
  - 左边界：`it1 = lower_bound(nums.begin(), nums.end(), target)`（第一个 $\ge \text{target}$ 的位置）；
  - 若 `it1 == nums.end() || *it1 != target`，说明不存在，直接输出 `-1 -1`；
  - 否则右边界为 `upper_bound(nums.begin(), nums.end(), target) - nums.begin() - 1`（第一个 $> \text{target}$ 的前一个位置）。
- **边界提醒**：务必处理空数组 $n = 0$ 以及数组全为 `target` 的情况！
- **头文件提示**：禁用万能头文件，请使用 `<algorithm>`、`<iostream>`、`<vector>`。
