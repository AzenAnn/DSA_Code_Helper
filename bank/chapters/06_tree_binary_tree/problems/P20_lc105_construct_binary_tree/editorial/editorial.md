# P0620 从前序与中序遍历序列构造二叉树 - 题解

## 思路分析

1. **哈希预处理定位根结点**：
   - 利用 `unordered_map<int, int> in_pos` 提前记录 `inorder[i] -> i` 的映射。每次确定当前子树根 `rootVal = preorder[preL]` 后，即可 $O(1)$ 找到根在中序中的位置 `pos = in_pos[rootVal]`。
2. **区间划分与防爆栈建树**：
   - 左子树结点数为 `leftSize = pos - inL`：
     - 左子树：`preorder[preL + 1 .. preL + leftSize]` 与 `inorder[inL .. pos - 1]`；
     - 右子树：`preorder[preL + leftSize + 1 .. preR]` 与 `inorder[pos + 1 .. inR]`。
   - 在退化为纯斜链的大数据（如 $n = 6000$）下，使用显式栈帧 `Frame` 迭代建树既清晰又能彻底规避递归栈溢出。
3. **输出**：
   - 使用 BFS 输出去除末尾 `null` 的规范层次序列化，并用迭代后序遍历输出第二行。

## 易错点提示

- 若每次在中序数组中线性查找根结点，在纯左斜链数据上会退化为 $O(n^2)$。
- `leftSize = pos - inL` 千万不要漏减 `inL`。

## 复杂度分析

- 时间复杂度：$O(n)$。
- 空间复杂度：$O(n)$。
