# P0603 二叉排序树（BST）的插入、删除与查找

- 难度：中等 (`medium`)
- 考频：高频 (`high`)
- 评测模式：标准输入输出 (`stdio`，支持 C++ / Python)
- 考点：`K06-03`

## 题目描述

维护一棵初始为空的二叉排序树（Binary Search Tree，BST），依次执行 $Q$ 条操作，每条操作为以下三种之一：
- `INSERT x`：将整数 $x$ 插入 BST 中；若 $x$ 已经存在于树中，则忽略该操作；
- `DELETE x`：将整数 $x$ 从 BST 中删除；若 $x$ 不存在，则忽略该操作；
- `FIND x`：查询整数 $x$ 是否存在于 BST 中，若存在输出一行 `YES`，否则输出一行 `NO`。

所有 $Q$ 条操作执行完毕后，输出最终 BST 的**中序遍历**序列（递增序列，以单个空格分隔）；若最终树为空，则输出 `EMPTY`。

## 输入格式

- 第 1 行：一个整数 $Q$（$1 \le Q \le 3000$），表示操作总数；
- 接下来 $Q$ 行：每行一条操作，格式为 `INSERT x`、`DELETE x` 或 `FIND x`（$|x| \le 10^9$）。

## 输出格式

- 对每条 `FIND x` 操作，依次输出一行 `YES` 或 `NO`；
- 最后一行输出最终 BST 的中序遍历结果（整数间以单个空格分隔，行末无多余空格）；若最终树为空，输出 `EMPTY`。

## 样例输入 1

```text
10
INSERT 5
INSERT 3
INSERT 7
INSERT 2
INSERT 4
INSERT 5
FIND 4
DELETE 5
FIND 5
DELETE 99
```

## 样例输出 1

```text
YES
NO
2 3 4 7
```

## 样例输入 2

```text
4
INSERT 10
DELETE 10
FIND 10
DELETE 10
```

## 样例输出 2

```text
NO
EMPTY
```

## 数据范围与提示

- $1 \le Q \le 3000$，$-10^9 \le x \le 10^9$；
- 建议亲手实现二叉链表的 `insertBST` 与 `deleteBST`（参数写 `BiNode *&`）；
- 删除左右孩子均存在的结点时，找到其**右子树的最左下结点（中序后继）**，用后继的值覆盖当前结点后，在**右子树**中递归删除该后继；
- 请勿使用 `<bits/stdc++.h>`，按需引入 `<iostream>`、`<string>`、`<vector>`。
