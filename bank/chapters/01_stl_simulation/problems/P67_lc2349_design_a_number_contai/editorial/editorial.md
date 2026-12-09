# P0167 设计数字容器系统 - 题解

## 思路分析

系统需要在支持单点覆盖的同时快速查询某个数字对应的最小下标，因此需要**两张哈希表联动维护状态**：

1. `unordered_map<int, int> idx2num`：记录每个下标当前存放的数字。
2. `unordered_map<int, set<int>> num2idxs`：记录每个数字当前出现的所有下标（利用 `std::set` 自动升序，最小值即 `*s.begin()`）。

操作实现：
- `CHANGE index number`：
  - 若 `index` 原先已存在且旧值 `old_num != number`，先从 `num2idxs[old_num]` 中 `erase(index)`；若该 `set` 变空，顺手 `num2idxs.erase(old_num)`。
  - 更新 `idx2num[index] = number`，并执行 `num2idxs[number].insert(index)`。
- `FIND number`：
  - 使用 `num2idxs.find(number)` 查找，若不存在或集合为空输出 `-1`，否则输出 `*sit->second.begin()`。

（注：也可用“小根堆 + 惰性删除”实现，查询时弹出已过期下标，均摊复杂度相同。）

## 复杂度分析

- **时间复杂度**：每次 `CHANGE` 为 $O(\log q)$，`FIND` 为 $O(1)$（取 `set::begin()`），总体 $O(q \log q)$。
- **空间复杂度**：$O(q)$。
