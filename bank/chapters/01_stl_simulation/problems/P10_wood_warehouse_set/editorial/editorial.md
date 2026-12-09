# P0110 木材仓库（set 查找最接近长度） - 题解

## 思路分析

仓库需要动态支持**判重插入**、**按值查找最接近元素**以及**删除指定元素**，这正是平衡二叉搜索树（C++ 中的 `std::set`）的典型应用场景。

### 1. 进货操作 `1 len`
调用 `s.insert(len)`，其返回值是一个 `pair<iterator, bool>`：
- 若 `.second == false`，说明 `len` 已存在，直接输出 `Already Exist`；
- 否则插入成功，不输出。

### 2. 出货操作 `2 len`
首先判断 `s.empty()`，若为空输出 `Empty`。否则调用 `auto it = s.lower_bound(len)`，定位到第一个 $\ge \text{len}$ 的元素：
- 若 `it == s.begin()`：集合中所有元素都 $\ge \text{len}$，最近的必然是 `*it`；
- 若 `it == s.end()`：集合中所有元素都 $< \text{len}$，最近的必然是最后一个元素 `*prev(it)`；
- 否则，前驱 `lo = *prev(it)` 与后继 `hi = *it` 夹住了 `len`（满足 `lo < len <= hi`）：
  - 比较 `len - lo` 与 `hi - len`；
  - 若 `len - lo <= hi - len`（注意等号表示差值相等时选较短的 `lo`），则选 `lo`，否则选 `hi`（当 `hi == len` 精确命中时，`hi - len = 0 < len - lo`，也会自然选中 `hi`）。
- 输出选中的长度并将其从 `s` 中 `erase`。

### 常见易错点
- 忘记对 `it == s.begin()` 判空就直接执行 `prev(it)` 会导致未定义行为（段错误）。
- 差值相等时应选较短的，判断条件必须是 `len - lo <= hi - len` 而非 `<`。
- 切勿使用全局 `std::lower_bound(s.begin(), s.end(), len)`，对 `std::set` 而言全局二分是 $O(n)$ 退化的，必须调用成员函数 `s.lower_bound(len)` 才是 $O(\log n)$！

## 复杂度分析

- **时间复杂度**：每次 `insert`、`lower_bound`、`erase` 均为 $O(\log m)$，总时间复杂度 $O(m \log m)$。
- **空间复杂度**：$O(m)$，用于存储仓库中尚未出货的木材。
