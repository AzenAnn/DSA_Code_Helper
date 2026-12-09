# P0915 设计哈希集合 - 题解

## 思路分析

哈希集合（HashSet）可看作「只存键、不存值」的哈希映射，同样适合用教材 9.4.2 节的**除留余数法 + 开放定址线性探测（带懒删除）**实现。

选取质数表长 `CAP = 65537`，维护数组 `keys_[CAP]` 与三态标记数组 `state_[CAP]`（`EMPTY` / `OCCUPIED` / `DELETED`）：
- **`add(k)`**：从 `h = k % CAP` 起向后线性探测，记录首个遇到的 `DELETED` 槽位 `first_del`：
  - 若途中发现 `OCCUPIED` 且 `keys_[pos] == k`，说明元素已存在，直接返回（不重复插入）；
  - 若探测到 `EMPTY`，说明元素不存在，将其写入 `first_del`（若有）或当前 `EMPTY` 槽位并标记 `OCCUPIED`。
- **`remove(k)`**：沿探测链找到 `OCCUPIED` 且 `keys_[pos] == k` 时，置为 `DELETED`（绝不置为 `EMPTY`）；遇到 `EMPTY` 即停止。
- **`contains(k)`**：沿探测链跳过 `DELETED` 继续向后查找，遇到 `OCCUPIED` 且匹配返回 `true`，遇到 `EMPTY` 返回 `false`。

## 易错点提醒

- 在 `add(k)` 遇到 `DELETED` 槽位时，若未继续检查后续探测链而直接写入，可能造成重复键并导致后续单次 `remove(k)` 无法彻底删干净；
- 删除后直接置 `EMPTY` 会截断同义词探测链，导致后续元素误报 `false`。

## 复杂度分析

- **时间复杂度**：平均单次操作 $O(1)$，总时间复杂度 $O(q)$。
- **空间复杂度**：$O(	ext{CAP})$。
