# P0237 循环有序列表的插入 - 题解

## 思路分析

对循环非降序单链表分类讨论即可做到一次线性遍历完成插入：

1. **空链表（`head == nullptr`）**：创建新结点并令其自成环 `node->next = node`，返回 `node`；
2. **单结点链表（`head->next == head`）**：直接将新结点接在 `head` 之后即可；
3. **多结点链表**：用一对相邻指针 `curr = head`、`next = head->next` 绕环扫描（条件 `next != head`）：
   - **情况 A（落在常规有序区间）**：若 `curr->val <= insertVal && insertVal <= next->val`，直接插在 `curr` 与 `next` 之间；
   - **情况 B（落在最大到最小的拐点处）**：若 `curr->val > next->val`，说明 `curr` 是最大值、`next` 是最小值，此时当 `insertVal >= curr->val`（新的全局最大值）或 `insertVal <= next->val`（新的全局最小值）时，插在 `curr` 与 `next` 之间；
   - **情况 C（绕环一周仍未触发）**：要么所有结点值完全相同，要么唯一的合法插入缝隙恰好就在 `(tail, head)` 之间；此时循环结束时 `curr` 正好是尾结点、`next` 正好是 `head`，直接插在 `curr` 与 `next` 之间即可！

## 复杂度分析

- 时间复杂度：$O(n)$，至多绕循环链表扫描一圈。
- 空间复杂度：$O(1)$，仅使用常数个指针变量。

## 常见易错点

- 循环链表没有 `nullptr` 结尾，终止条件必须判断 `next != head`；
- 漏掉“全部结点值相等”或“拐点恰好在尾结点与 `head` 之间”的边界情况。
