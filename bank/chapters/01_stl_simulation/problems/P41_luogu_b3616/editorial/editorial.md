# P0141 【模板】队列 - 题解

## 思路分析

队列是先进先出（FIFO）的线性结构。C++ 中使用 `std::queue<int>`（Python 中使用 `collections.deque`）即可在均摊 $O(1)$ 时间内完成所有操作：
- `1 x`：`q.push(x)`；
- `2`：若 `q.empty()` 输出 `ERR_CANNOT_POP`，否则 `q.pop()`；
- `3`：若 `q.empty()` 输出 `ERR_CANNOT_QUERY`，否则输出 `q.front()`；
- `4`：输出 `q.size()`。

> 注意：在 Python 中**不要**使用 `list.pop(0)` 模拟队列，那会导致单次出队退化为 $O(n)$；请务必使用 `collections.deque.popleft()`。

## 复杂度分析
- **时间复杂度**：每次操作 $O(1)$，总体 $O(n)$。
- **空间复杂度**：$O(n)$。
