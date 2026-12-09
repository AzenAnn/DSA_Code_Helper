# P0208 删除单链表值在 [mink, maxk] 内的结点 - 题解

## 思路分析

在单链表中删除结点必须知道它的**前驱结点**，而头结点本身没有前驱，若单独分类讨论容易在连续删除表头或删空链表时出错。

最稳妥的做法是引入**虚拟头结点（哨兵结点）** `ListNode dummy(0, head)`，令指针 `cur = &dummy` 始终指向当前待检查结点 `cur->next` 的前驱：

1. 当 `cur->next != nullptr` 时，判断 `cur->next->val` 是否满足 `mink <= val <= maxk`；
2. 若满足条件：
   - 暂存 `ListNode* target = cur->next;`
   - 断链：`cur->next = target->next;`
   - 释放内存：`delete target;`
   - **注意**：此时 `cur` 不后移，下一轮继续检查新的 `cur->next`；
3. 若不满足条件：`cur = cur->next;` 向前推进；
4. 循环结束后返回 `dummy.next`。

## 复杂度分析

- **时间复杂度**：$O(n)$，每个结点恰好被检查一次。
- **空间复杂度**：$O(1)$，仅在栈上创建一个虚拟头结点与常数个指针。
