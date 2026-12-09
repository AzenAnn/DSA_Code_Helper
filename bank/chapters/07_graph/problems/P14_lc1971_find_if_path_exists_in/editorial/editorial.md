# P0714 寻找图中是否存在路径 - 题解

## 思路分析

1. **问题本质**：
   - 在无向图中，“从 `source` 到 `destination` 是否存在路径”等价于“两个顶点是否属于同一个连通分量”。
2. **方法一：并查集（最简洁、无需存图）**：
   - 初始化大小为 `n` 的并查集 `fa[i] = i`；
   - 边读入每条无向边 `(u, v)` 边执行 `unite(u, v)`；
   - 最后判断 `find(source) == find(destination)`，相等输出 `YES`，否则输出 `NO`。
   - 当 `source == destination` 时，哪怕 `m = 0`，`find(source) == find(destination)` 自然成立并输出 `YES`。
3. **方法二：BFS / 迭代 DFS**：
   - 建双向邻接表，从 `source` 出发做 BFS，一旦遇到 `destination` 提前结束并输出 `YES`，队列空仍未遇到则输出 `NO`。

## 复杂度分析

- 时间复杂度：$O(n + m \cdot lpha(n))$（并查集）或 $O(n + m)$（BFS）。
- 空间复杂度：$O(n)$（并查集）或 $O(n + m)$（BFS）。
