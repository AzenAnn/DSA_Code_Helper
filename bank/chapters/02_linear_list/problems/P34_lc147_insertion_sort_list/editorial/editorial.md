# P0234 对链表进行插入排序 - 题解

## 思路分析

数组上的直接插入排序可以借助下标从后往前扫描；单链表只能单向遍历，因此我们引入**虚拟头结点 `dummy`**（指向当前有序链表的头结点）和指针 **`lastSorted`**（始终指向已排序部分的最后一个结点），从前往后定位插入点：

1. 初始化 `dummy.next = head`，`lastSorted = head`，待插入结点 `curr = head->next`；
2. 若 `lastSorted->val <= curr->val`，说明 `curr` 本身就不小于有序段最大值，无需挪动，只需 `lastSorted = lastSorted->next`；
3. 否则从 `prev = &dummy` 开始，沿 `while (prev->next->val <= curr->val) prev = prev->next` 找到第一个大于 `curr->val` 的结点之前的位置（使用 `<=` 还可以保证插入排序的**稳定性**）；
4. 执行三步摘链与插链：
   - `lastSorted->next = curr->next;`
   - `curr->next = prev->next;`
   - `prev->next = curr;`
5. 更新 `curr = lastSorted->next`，重复直到 `curr == nullptr`。

## 复杂度分析

- 时间复杂度：最坏情况（完全逆序）为 $O(n^2)$；最好情况（已经有序）由于 `lastSorted->val <= curr->val` 剪枝，仅需 $O(n)$。
- 空间复杂度：$O(1)$（仅使用常数个辅助指针，原地重排链表结点）。

## 常见易错点

- 不设虚拟头结点时，插入到表头需要单独特判并更新 `head`，容易漏改头指针；
- 忘记维护 `lastSorted` 剪枝会导致已经有序的链表依然退化为 $O(n^2)$；
- 修改 `curr->next` 前若没有先把 `lastSorted->next` 指向 `curr->next`，会形成自环或丢失后续链表。
