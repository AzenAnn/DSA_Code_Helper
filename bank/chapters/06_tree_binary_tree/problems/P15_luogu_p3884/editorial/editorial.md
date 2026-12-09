# P0615 [JLOI2009] 二叉树问题 - 题解

## 思路分析

本题是**三叉链表（含父指针 `parent`）**与**二叉树基础属性 + 最近公共祖先（LCA）**的经典结合题：

1. **建树与层序统计（深度与宽度）**：
   - 读入每条有向父子边 `(u, v)` 时，同时记录孩子列表 `children[u].push_back(v)` 与父指针 `parent[v] = u`；
   - 从根结点 `1` 开始 BFS，`depth[1] = 1`，每个孩子 `depth[v] = depth[u] + 1`，同时统计每层结点数 `level_cnt[d]++`；
   - 深度即为 `max(depth[u])`，宽度即为 `max(level_cnt[d])`。
2. **沿父指针求最近公共祖先与带权距离**：
   - 从 `x` 沿 `parent` 指针一路向上标记所有祖先（含 `x` 自身）；
   - 再从 `y` 沿 `parent` 指针向上走，首次遇到的已标记结点即为 `lca = LCA(x, y)`；
   - 路径必先从 `x` 向上走 `depth[x] - depth[lca]` 步到达 `lca`（每步代价 2），再向下走 `depth[y] - depth[lca]` 步到达 `y`（每步代价 1），故距离为：
     $$\text{dist}(x, y) = 2 \cdot (\text{depth}[x] - \text{depth}[\text{lca}]) + (\text{depth}[y] - \text{depth}[\text{lca}])$$
   - 当 `x == y` 时，距离自然为 `0`。

## 复杂度分析

- 时间复杂度：$O(n)$，BFS 遍历所有结点与沿父指针向上寻找 LCA 均至多访问 $n$ 个结点。
- 空间复杂度：$O(n)$，用于存储树结构、父指针、深度与每层计数数组。
