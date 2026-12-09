# P0143 【模板】堆 - 题解

## 思路分析

小根堆（二叉堆）支持 $O(\log n)$ 插入元素、$O(1)$ 查询最小值、$O(\log n)$ 删除最小值。

- **C++**：使用 `priority_queue<int, vector<int>, greater<int>> pq;`（需包含 `<queue>`、`<vector>`、`<functional>`）。
- **Python**：标准库 `heapq` 默认就是小根堆，提供 `heappush`、`heap[0]`、`heappop`。

若需要练习手写二叉堆，可用数组 `h[1..sz]` 维护：
- 插入时放至 `h[++sz]` 并向上调整（`siftUp`）；
- 删除堆顶时令 `h[1] = h[sz--]` 并向下调整（`siftDown`）。

## 复杂度分析
- **时间复杂度**：每次插入/删除 $O(\log n)$，查询 $O(1)$，总时间 $O(n \log n)$。
- **空间复杂度**：$O(n)$。
