# P0231 奇偶链表 - 题解

## 思路分析

原地维护两条子链：一条以 `head` 为首的奇数位链，一条以 `evenHead = head->next` 为首的偶数位链，用尾指针 `odd`、`even` 交替推进：

1. 若 `head == nullptr || head->next == nullptr`，无需重排直接返回。
2. 当 `even != nullptr && even->next != nullptr` 时：
   - 下一个奇数位结点正是 `even->next`，将其接到 `odd->next` 并后移 `odd`；
   - 下一个偶数位结点正是新 `odd->next`（可能为 `nullptr`），将其接到 `even->next` 并后移 `even`。
3. 退出循环时：
   - 若总长为奇数，`even` 刚好变为 `nullptr`，最后一个偶数结点的 `next` 已被正确置空；
   - 若总长为偶数，`even` 停在原链表的最后一个结点，其 `next` 本就是 `nullptr`。
4. 最后令 `odd->next = evenHead` 将偶链拼到奇链之后即可。

## 复杂度分析

- **时间复杂度**：$O(n)$，每个结点仅被访问和重连一次。
- **空间复杂度**：原地重连仅用 $O(1)$ 额外指针。
