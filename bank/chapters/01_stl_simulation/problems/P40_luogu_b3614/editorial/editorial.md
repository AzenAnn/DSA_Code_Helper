# P0140 【模板】栈 - 题解

## 思路分析

栈是后进先出（LIFO）的线性结构。C++ 中可以直接使用 `std::stack<unsigned long long>` 或 `std::vector<unsigned long long>` 模拟栈（`push_back` / `pop_back` / `back` / `empty` / `size`），每种操作均为均摊 $O(1)$。

## 关键注意点
1. **无符号 64 位整数**：题目给定 $0 \le x < 2^{64}$，有符号 `long long` 最大只到 $2^{63} - 1$，因此必须使用 `unsigned long long`。
2. **多组数据重置**：在 `while (T--)` 循环体内声明局部栈容器，或在每组开头彻底清空，防止上一组残留元素污染当前组。
3. **空栈输出字符串**：`pop` 空栈输出 `Empty`，`query` 空栈输出 `Anguei!`（注意大小写和感叹号）。

## 复杂度分析
- **时间复杂度**：每次操作均摊 $O(1)$，总体 $O(\sum n)$。
- **空间复杂度**：$O(\max n)$。
