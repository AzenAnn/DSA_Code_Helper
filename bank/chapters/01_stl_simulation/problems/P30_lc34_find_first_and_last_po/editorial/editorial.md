# P0130 在排序数组中查找元素的第一个和最后一个位置 - 题解

## 思路分析

在非递减有序数组中求目标值 `target` 的区间 `[first, last]`，可以拆解为两次标准二分查找：

1. **左边界**：`left = lower_bound(nums.begin(), nums.end(), target)` 找到第一个 **$\ge \text{target}$** 的位置。
   - 若 `left == nums.end()`（包括空数组 $n = 0$ 或 `target` 大于所有元素）或 `*left != target`（`target` 落在两个元素之间或小于最小元素），则目标不存在，直接输出 `-1 -1`。
2. **右边界**：当目标确定存在时，`right = upper_bound(nums.begin(), nums.end(), target)` 找到第一个 **$> \text{target}$** 的位置，其前一位 `right - nums.begin() - 1` 即为最后一个等于 `target` 的下标。

### 手写二分对比

- 求左边界时，若 `nums[mid] >= target` 则 `r = mid`，否则 `l = mid + 1`，`mid = l + (r - l) / 2`；
- 求右边界时，若 `nums[mid] <= target` 则 `l = mid`，否则 `r = mid - 1`，此时 `mid` 必须**向上取整** `l + (r - l + 1) / 2`，否则在 `l + 1 == r` 时会陷入死循环。

## 复杂度分析

- **时间复杂度**：查找过程 $O(\log n)$（读入数组 $O(n)$）。
- **空间复杂度**：$O(n)$ 存储数组，查找额外空间 $O(1)$。
