# P0233 重排链表 - 题解

## 思路分析

本题是单链表三大基础套路（**找中点 + 逆置 + 交替合并**）的经典综合应用，也是 408 考研数据结构真题（2019 年第 41 题）的标准模型：

1. **寻找中点并断开前后两半**：
   - 设 `slow = head, fast = head`，循环条件 `fast->next != nullptr && fast->next->next != nullptr`；
   - 结束后前半段长度为 $\lceil n/2 \rceil$（以 `slow` 结尾），后半段长度为 $\lfloor n/2 \rfloor$（以 `slow->next` 开头）；
   - 令 `second = slow->next; slow->next = nullptr;` 彻底切断两段联系。
2. **原地反转后半段**：调用三指针反转 `second = reverseList(second)`，此时后半段顺序变为 $L_{n-1} \to L_{n-2} \to \dots$。
3. **交替穿插合并**：
   - 令 `p1 = head, p2 = second`。因为前半段长度总 $\ge$ 后半段长度，只需判断 `while (p2 != nullptr)`：
     ```cpp
     ListNode* n1 = p1->next;
     ListNode* n2 = p2->next;
     p1->next = p2;
     p2->next = n1;
     p1 = n1;
     p2 = n2;
     ```
   - 当 $n$ 为奇数时，前半段多出的那一个中点结点恰好留在最后，且其 `next` 已在第 1 步被置空，天然收尾。

## 易错点提醒

- 忘记执行 `slow->next = nullptr` 断链会导致重排后链表末尾形成自环或二元环。
- 交替合并时必须同时先暂存 `n1 = p1->next` 和 `n2 = p2->next`，再修改指针。

## 复杂度分析

- **时间复杂度**：$O(n)$，三步均为线性遍历。
- **空间复杂度**：原地指针重排仅需 $O(1)$ 额外空间。
