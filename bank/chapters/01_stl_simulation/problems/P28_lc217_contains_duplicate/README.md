# P0128 存在重复元素

- 难度：easy
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-01`、`K01-02`（`sort + unique` 去重判重 / 哈希集合 `unordered_set`）
- 来源：[力扣 217 存在重复元素](https://leetcode.cn/problems/contains-duplicate/)

## 题目描述

给你一个整数数组 `nums`。如果任一值在数组中**出现至少两次**，请输出 `true`；如果数组中每个元素**互不相同**，请输出 `false`。

## 输入格式

第一行包含一个正整数 $n$，表示数组长度。

第二行包含 $n$ 个用空格隔开的整数 $\text{nums}[0], \text{nums}[1], \dots, \text{nums}[n-1]$。

## 输出格式

输出一行，为 `true` 或 `false`（全小写）。

## 样例输入 1

```
4
1 2 3 1
```

## 样例输出 1

```
true
```

## 样例输入 2

```
4
1 2 3 4
```

## 样例输出 2

```
false
```

## 样例输入 3

```
10
1 1 1 3 3 4 3 2 4 2
```

## 样例输出 3

```
true
```

## 数据范围与提示

- $1 \le n \le 10^5$
- $-10^9 \le 	ext{nums}[i] \le 10^9$
- **推荐做法**：
  1. **排序去重**：先 `sort(nums.begin(), nums.end())`，再判断 `unique(nums.begin(), nums.end()) != nums.end()`（或检查相邻元素是否存在 `nums[i] == nums[i - 1]`），时间 $O(n \log n)$，最坏性能极稳定；
  2. **哈希集合**：逐个插入 `unordered_set<int>`，若 `insert` 返回的 `second` 为 `false` 则说明存在重复，平均时间 $O(n)$。
- **易错点**：使用 `std::unique` 去重前**必须先排序**，因为 `unique` 仅移除**相邻**的重复元素。
- **头文件提示**：禁用万能头文件，请使用 `<algorithm>`、`<iostream>`、`<vector>`（或 `<unordered_set>`）。
