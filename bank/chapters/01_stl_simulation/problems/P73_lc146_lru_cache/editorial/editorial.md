# P0173 LRU 缓存 - 题解

## 思路分析

LRU 缓存要求 `get` 和 `put` 均为 $O(1)$：
- **快速按 `key` 定位**：需要哈希表 `unordered_map`；
- **快速将任意条目移到最新端，并能 $O(1)$ 删除最久未使用的条目**：需要双向链表 `std::list`。

因此经典组合为：
- `list<pair<int, int>> cache`：表头 `front()` 存放最近使用的条目，表尾 `back()` 存放最久未使用的条目；
- `unordered_map<int, list<pair<int, int>>::iterator> pos`：从 `key` 映射到其在 `cache` 中的迭代器。

### 核心操作
1. **`get(k)`**：
   - 在 `pos` 中查找 `k`；若不存在输出 `-1`；
   - 若存在，调用 `cache.splice(cache.begin(), cache, it->second)` 将节点直接挪至表头（只改链表前后指针，**不会使任何迭代器失效**），然后输出 `it->second->second`。
2. **`put(k, v)`**：
   - 若 `k` 已存在：更新 `it->second->second = v`，并同样用 `splice` 移到表头；
   - 若 `k` 不存在：
     - 若当前 `cache.size() == cap`，先取 `evictKey = cache.back().first`，执行 `pos.erase(evictKey)`，再执行 `cache.pop_back()`；
     - 调用 `cache.emplace_front(k, v)` 并将 `pos[k] = cache.begin()`。

### 常见易错点
- **先删链表再删哈希表**：`cache.pop_back()` 之后 `cache.back()` 已失效，会导致悬空引用或删错键。
- **`put` 更新已存在键时忘记移到表头**：LRU 规定更新已存在键也算一次使用。
- 只用 `vector` 扫描维护时间戳，在大规模 `cap = 1000, q = 20000` 时复杂度退化为 $O(q \cdot \text{cap})$。

## 复杂度分析

- **时间复杂度**：每次 `get` 与 `put` 平均 $O(1)$，总时间 $O(q)$。
- **空间复杂度**：$O(\text{cap})$。
