# P0502 顺时针螺旋输出矩阵 - 题解

## 思路分析

用四条边界 `top = 0, bottom = m - 1, left = 0, right = n - 1` 围住尚未遍历的子矩阵，只要 `top <= bottom && left <= right`，就按顺时针依次遍历一圈的四条边，每走完一条边立即将对应边界向内收缩一格：

1. **上边（从左到右）**：`j` 从 `left` 到 `right`，访问 `a[top][j]`，随后 `top++`；
2. **右边（从上到下）**：`i` 从 `top` 到 `bottom`，访问 `a[i][right]`，随后 `right--`；
3. **下边（从右到左）**：**仅当 `top <= bottom` 时**，`j` 从 `right` 到 `left`，访问 `a[bottom][j]`，随后 `bottom--`；
4. **左边（从下到上）**：**仅当 `left <= right` 时**，`i` 从 `bottom` 到 `top`，访问 `a[i][left]`，随后 `left++`。

## 复杂度分析

- 时间复杂度：$O(m \times n)$，矩阵中每个元素恰好被访问和输出一次。
- 空间复杂度：$O(1)$ 额外空间（不计存储矩阵与输出数组）。

## 常见易错点

- 遍历下边和左边前必须加 `if (top <= bottom)` 和 `if (left <= right)` 判断，否则在矩阵为 $1 \times n$、$m \times 1$ 或最内层只剩一行/一列时会重复输出。
