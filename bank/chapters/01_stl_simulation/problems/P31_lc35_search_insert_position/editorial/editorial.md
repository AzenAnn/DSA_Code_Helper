# P0131 搜索插入位置 - 题解

## 思路分析

因为 `nums` 严格递增且无重复元素，分两种情况讨论：
- 若 `target` 存在于 `nums[i]`，那么 `i` 是第一个满足 `nums[i] >= target` 的位置；
- 若 `target` 不存在，则它应插入在所有 `< target` 的元素之后、第一个 `> target` 的元素之前，下标同样是第一个满足 `nums[i] >= target` 的位置（若所有元素都 `< target`，则为 `n`）。

因此本题与 `std::lower_bound` 的语义**完全一致**，直接输出 `lower_bound(nums.begin(), nums.end(), target) - nums.begin()` 即可。

若手写左闭右开二分 `[l, r)`，初始化 `l = 0, r = n`（注意 `r` 必须是 `n` 而不是 `n - 1`，以便覆盖插入末尾的情况）：
```cpp
int l = 0, r = n;
while (l < r) {
    int mid = l + (r - l) / 2;
    if (nums[mid] >= target) r = mid;
    else l = mid + 1;
}
```
循环结束时的 `l` 即为答案。

## 复杂度分析

- **时间复杂度**：二分查找 $O(\log n)$（输入 $O(n)$）。
- **空间复杂度**：$O(n)$。
