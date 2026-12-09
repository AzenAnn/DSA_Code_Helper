# P0611 平衡二叉树（AVL）插入建树 - 题解

## 思路分析

1. **结点池与高度维护**：
   - 使用数组结点池 `pool_`，约定下标 `0` 为高度 `0` 的空结点哨兵，可省去大量空指针判断并避免动态内存碎片。
   - 每个结点维护 `height = 1 + max(height(left), height(right))`，平衡因子定义为 `bf = height(left) - height(right)`。
2. **四种旋转调整**：
   - 递归插入返回时先调用 `updateHeight(u)`，再计算 `bf = balanceFactor(u)`：
     - 若 `bf == 2`（左子树偏高）：
       - 当 `balanceFactor(left) < 0` 时为 **LR 型**，先 `left = rotateLeft(left)`；
       - 再对 `u` 执行 `rotateRight(u)`（同时覆盖 **LL 型** 与 **LR 型** 第二步）。
     - 若 `bf == -2`（右子树偏高）：
       - 当 `balanceFactor(right) > 0` 时为 **RL 型**，先 `right = rotateRight(right)`；
       - 再对 `u` 执行 `rotateLeft(u)`（同时覆盖 **RR 型** 与 **RL 型** 第二步）。
   - 在 `rotateRight(y)` / `rotateLeft(x)` 中，**必须先更新降为子结点的原根高度，再更新升为新根的结点高度**。
3. **输出与边界**：
   - 由于 AVL 树严格平衡，树高不超过 $1.44 \log_2(n + 2)$（当 $n \le 20000$ 时至多为 21），递归深度极浅。
   - $n = 0$ 时直接输出 `EMPTY` 与 `0`。

## 复杂度分析

- 时间复杂度：$O(n \log n)$，每次插入及旋转调整仅沿根到叶路径访问 $O(\log n)$ 个结点。
- 空间复杂度：$O(n)$，用于结点池与先序结果数组。
