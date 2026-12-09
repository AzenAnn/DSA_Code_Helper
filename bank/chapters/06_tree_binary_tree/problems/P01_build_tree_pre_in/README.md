# P0601 前序与中序遍历重构二叉树

- 难度：中等 (`medium`)
- 考频：高频 (`high`)
- 评测模式：函数模式 (`function`，仅支持 C++)
- 考点：`K06-01`、`K06-02`

## 题目描述

给定一棵二叉树的**前序遍历**序列 `preorder` 和**中序遍历**序列 `inorder`（树中所有结点的值互不相同），请你编写函数 `buildTree` 唯一重构出这棵二叉树，并返回其根结点指针。

评测驱动程序会自动调用你的 `buildTree` 函数，并对返回的二叉树执行**层次遍历**输出（若为空树，驱动输出 `EMPTY`）。

### 结点定义与函数签名

```cpp
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* buildTree(const std::vector<int>& preorder, const std::vector<int>& inorder);
```

> 请勿在 `solution.cpp` 中编写 `main()` 函数，也不要使用 `<bits/stdc++.h>`。

## 输入格式（供本地自测参考）

评测驱动按如下格式读取输入：
- 第 1 行：一个整数 $n$（$0 \le n \le 50000$），表示二叉树结点个数；
- 第 2 行（若 $n > 0$）：$n$ 个互不相同的整数，表示前序遍历序列；
- 第 3 行（若 $n > 0$）：$n$ 个互不相同的整数，表示中序遍历序列。

## 输出格式（驱动输出）

- 若二叉树为空（返回 `nullptr`），输出一行 `EMPTY`；
- 否则输出一行 $n$ 个由单个空格分隔的整数，为重构二叉树的层次遍历序列。

## 样例输入 1

```text
6
1 2 4 5 3 6
4 2 5 1 3 6
```

## 样例输出 1

```text
1 2 3 4 5 6
```

## 样例输入 2

```text
0
```

## 样例输出 2

```text
EMPTY
```

## 数据范围与提示

- $0 \le n \le 50000$，结点值在 `int` 范围内且互不相同；
- 保证输入的前序与中序序列一定对应一棵合法二叉树；
- 若在中序序列中每次线性查找根结点位置，退化斜树时时间复杂度为 $O(n^2)$，建议用 `std::unordered_map<int, int>` 预处理每个值在中序序列中的下标，使整体时间复杂度达到 $O(n)$；
- 注意左子树结点数 `leftSize = rootIdx - inL`，递归区间边界要仔细核对。
