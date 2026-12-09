# P0103 LRU 缓存机制模拟 - 题解

## 思路分析

要同时满足以下两种操作均为 $O(1)$：
- 按 `key` 快速查找是否存在并取到对应结点；
- 将任意结点移动到“最近使用”的位置，并能快速删除“最久未使用”的结点。

单个容器无法同时胜任（哈希表无顺序，双向链表查找是 $O(n)$），经典解法是**双向链表 + 哈希表**协同工作：

1. **`std::list<pair<int, int>> lst`**：按最近使用顺序存放 `(key, value)`，约定**表头最新、表尾最旧**。链表里之所以要同时存 `key`，是因为淘汰表尾结点时，需要通过 `lst.back().first` 反过来从哈希表删除对应索引。
2. **`std::unordered_map<int, list<pair<int, int>>::iterator> pos`**：从 `key` 直接映射到它在 `lst` 中的迭代器。
3. **`touch(it)`**：调用 `lst.splice(lst.begin(), lst, it)` 将 `it` 指向的结点摘下来插到表头。`splice` 只修改内部前后指针，时间复杂度 $O(1)$，且**不会让任何迭代器失效**。
4. **`get(key)`**：查 `pos`，不存在返回 `-1`；存在则 `touch` 并返回 `value`。
5. **`put(key, value)`**：
   - 若 `key` 已存在：修改 `value` 并 `touch`；
   - 若不存在：若 `lst.size() == cap`，**先 `pos.erase(lst.back().first)`，再 `lst.pop_back()`**；然后 `lst.push_front({key, value})` 并记录 `pos[key] = lst.begin()`。

## 常见易错点

- 淘汰表尾时顺序写反（先 `pop_back()` 再访问 `lst.back()`）引发未定义行为 / RE。
- `PUT` 更新已有键时误将其当作新键触发淘汰，或忘记把该键移到表头。
- 用 `vector` 模拟移动导致单次操作退化为 $O(C)$，在 $C = 50000, Q = 200000$ 时必然 TLE。

## 复杂度分析

- **时间复杂度**：每次 `GET` / `PUT` 平均 $O(1)$，总时间 $O(Q)$。
- **空间复杂度**：$O(C)$。
