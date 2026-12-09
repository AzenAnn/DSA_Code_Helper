# P0222 设计链表 - 题解

## 思路分析

本题考察链表的基础结构设计与指针维护，核心在于如何用**哨兵结点（虚拟头尾结点）**统一处理各种边界情况。

采用**带虚拟头结点 `head` 与虚拟尾结点 `tail` 的双向链表**，同时维护当前元素个数 `size`：

1. **初始化**：构造 `head` 与 `tail`，令 `head->next = tail`、`tail->prev = head`，`size = 0`。
2. **双向定位 `getNode(index)`**：
   - 若 `index < size - index`，从 `head->next` 向右走 `index` 步；
   - 否则从 `tail->prev` 向左走 `size - 1 - index` 步。
   这样单次按位定位最多走 $\lfloor \text{size}/2 \rfloor$ 步。
3. **插入 `addAtIndex(index, val)`**：
   - 若 `index > size`，直接返回；
   - 若 `index < 0`，按题意修正为 `index = 0`；
   - 找到后继结点 `succ`（`index == size` 时为 `tail`，否则为 `getNode(index)`）及其前驱 `pred = succ->prev`；
   - 新建结点 `node(val, pred, succ)`，令 `pred->next = node; succ->prev = node; size++`。
   - `addAtHead(val)` 与 `addAtTail(val)` 可直接分别复用 `addAtIndex(0, val)` 与 `addAtIndex(size, val)`（均只需 $O(1)$ 定位）。
4. **删除 `deleteAtIndex(index)`**：
   - 若 `index < 0 || index >= size`，直接返回；
   - 定位目标结点 `target = getNode(index)`，断开链接 `target->prev->next = target->next; target->next->prev = target->prev;`，释放内存并 `size--`。
5. **查询 `get(index)`**：越界返回 `-1`，否则返回 `getNode(index)->val`。

## 易错点提醒

- `addAtIndex` 在 `index < 0` 时应插入表头而非忽略；`index == size` 时合法（尾插），`index > size` 才忽略。
- 双向链表插入和删除时务必保持前驱、后继四个指针同步更新，并在析构或删除时释放结点内存防止泄漏。

## 复杂度分析

- **时间复杂度**：`addAtHead`、`addAtTail` 为 $O(1)$；`get`、`addAtIndex`、`deleteAtIndex` 为 $O(\min(\text{index}, \text{size}-\text{index})) = O(\text{size})$；总时间复杂度 $O(q^2)$，对于 $q \le 5000$ 仅需数毫秒。
- **空间复杂度**：$O(\text{size}) = O(q)$，用于存储链表结点。
