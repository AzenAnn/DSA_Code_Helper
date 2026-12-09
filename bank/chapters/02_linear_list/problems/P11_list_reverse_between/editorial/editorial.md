# P0211 反转单链表指定区间 [left, right] - 题解

## 思路分析

使用**虚拟头结点 + 一次遍历头插法（穿针引线法）**，可以在一趟扫描内优雅地完成局部区间反转，并自动兼容 `left == 1`（反转包含表头）的边界情况：

1. 若 `head == nullptr` 或 `left >= right`，无需反转直接返回 `head`；
2. 构造虚拟头结点 `ListNode dummy(0, head)`，令 `pre = &dummy` 向前走 `left - 1` 步，此时 `pre` 恰好指向区间前驱，`cur = pre->next` 指向区间第一个结点（反转完成后它会自然成为区间尾结点）；
3. 循环 `right - left` 次，每次把 `cur` 后面的结点 `nxt = cur->next` 摘下来并插入到 `pre` 之后：
   - `cur->next = nxt->next;`（`cur` 接上更后面的结点）
   - `nxt->next = pre->next;`（`nxt` 指向当前区间头部）
   - `pre->next = nxt;`（`pre` 指向新的区间头部 `nxt`）
4. 返回 `dummy.next`。

## 复杂度分析

- **时间复杂度**：$O(n)$，最多只需走到第 `right` 个结点，一趟完成。
- **空间复杂度**：$O(1)$，仅使用常数个指针变量。
