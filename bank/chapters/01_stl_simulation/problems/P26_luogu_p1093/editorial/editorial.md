# P0126 [NOIP 2007 普及组] 奖学金 - 题解

## 思路分析

典型三级关键字结构体排序问题：

1. 定义结构体 `Student { int id, cn, total; }`，读入第 `i`（从 `1` 开始）个学生的三科成绩 `cn, ma, en` 时顺带计算 `total = cn + ma + en`。
2. 调用 `std::sort` 并传入 Lambda 比较函数：
   - 若 `x.total != y.total`，返回 `x.total > y.total`（总分降序）；
   - 否则若 `x.cn != y.cn`，返回 `x.cn > y.cn`（语文降序）；
   - 否则返回 `x.id < y.id`（学号升序）。
3. 排序后直接输出前 $5$ 项的 `id` 与 `total`。

> **小技巧**：因为初始数组本来就是按 `id` 从小到大排的，如果改用 `std::stable_sort` 只比较 `(total, cn)`，相等时也能自动保持学号升序！

## 复杂度分析

- **时间复杂度**：$O(n \log n)$。
- **空间复杂度**：$O(n)$。
