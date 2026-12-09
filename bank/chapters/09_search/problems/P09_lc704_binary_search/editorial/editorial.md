# P0909 二分查找 - 题解

## 思路分析

数组 `nums` 严格递增且元素互不相同，是最标准的**折半查找（Binary Search）**场景。

### 非递归写法（推荐）

维护闭区间 `[l, r]`，初始 `l = 0, r = n - 1`：
- 循环条件为 `l <= r`（因为 `l == r` 时闭区间内仍有 1 个未检元素）；
- 取中点 `mid = l + (r - l) / 2`；
- 若 `nums[mid] == target`，直接返回 `mid`；
- 若 `nums[mid] < target`，说明目标只可能在右半 `[mid + 1, r]`，令 `l = mid + 1`；
- 若 `nums[mid] > target`，说明目标只可能在左半 `[l, mid - 1]`，令 `r = mid - 1`。

### 递归写法

```cpp
int binarySearch(const vector<int>& nums, int l, int r, int target) {
    if (l > r) return -1;
    int mid = l + (r - l) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) return binarySearch(nums, mid + 1, r, target);
    return binarySearch(nums, l, mid - 1, target);
}
```

## 复杂度分析

- **时间复杂度**：每次将搜索区间减半，时间复杂度为 $O(\log n)$。
- **空间复杂度**：非递归版为 $O(1)$，递归版因调用栈深度为 $O(\log n)$。
