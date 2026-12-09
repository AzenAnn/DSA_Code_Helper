# P0232 分隔链表 - 题解

## 思路分析

链表按条件稳定拆分的最标准范式是**双虚拟头结点尾插法**：

1. 创建两条空链 `smallDummy`（收集值严格 `< x` 的结点）与 `largeDummy`（收集值 `>= x` 的结点），并维护尾指针 `smallTail`、`largeTail`。
2. 从头到尾顺序扫描原链表 `cur`：
   - 若 `cur->val < x`，尾插到 `smallTail` 后并推进 `smallTail`；
   - 否则尾插到 `largeTail` 后并推进 `largeTail`。
   由于均采用尾插法，两条子链内部的相对顺序天然与原链表完全一致。
3. **收尾断环与拼接**：
   ```cpp
   largeTail->next = nullptr;       // 关键：切断可能残留的旧指针，防止成环
   smallTail->next = largeDummy.next;
   return smallDummy.next;
   ```
   即使 `smallDummy` 或 `largeDummy` 中有一条为空，上述两句仍然完全正确。

## 易错点提醒

- 忘记 `largeTail->next = nullptr` 是本题头号致命 Bug：当原链表最后一个元素 `< x` 时，`largeTail` 所指结点的 `next` 仍指向后续已归入 `small` 的结点，拼接后必然成环导致输出死循环（TLE/OLE）。

## 复杂度分析

- **时间复杂度**：$O(n)$，一次遍历完成拆分与拼接。
- **空间复杂度**：原地复用结点，仅需 $O(1)$ 额外指针。
