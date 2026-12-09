# P0160 基于时间的键值存储 - 题解

## 思路分析

1. **数据结构选型**
   由于所有 `SET` 操作的 `timestamp` 严格递增，同一个 `key` 对应的历史记录天然按时间戳升序排列。因此可以用：
   ```cpp
   unordered_map<string, vector<pair<int, string>>> store;
   ```
   - `SET key value timestamp`：直接 `store[key].emplace_back(timestamp, value)`，均摊 $O(1)$。
   - `GET key timestamp`：先使用 `auto it = store.find(key)` 判断 `key` 是否存在（**切勿直接写 `store[key]`**，否则会对不存在的键自动插入空 `vector`）；若不存在输出 `NULL`。
2. **二分查找最大不超过 `timestamp` 的版本**
   在有序数组 `vec` 上用 `std::upper_bound` 查找第一个时间戳**严格大于** `timestamp` 的位置 `pos`：
   - 若 `pos == vec.begin()`，说明所有记录的时间戳都大于 `timestamp`，输出 `NULL`；
   - 否则 `prev(pos)` 即为时间戳不超过 `timestamp` 的最新记录，输出 `prev(pos)->second`。

（注：即使 `SET` 时间戳不递增，也可以将内层换成 `map<int, string>` 并使用成员函数 `upper_bound`。）

## 复杂度分析

- **时间复杂度**：`SET` 均摊 $O(1)$；`GET` 为 $O(\log m)$（$m$ 为该键的历史版本数），总体 $O(q \log q)$。
- **空间复杂度**：$O(q)$。
