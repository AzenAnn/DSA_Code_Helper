# P0516 螺旋矩阵 - 题解

## 思路分析

维护当前尚未遍历的子矩阵的四条边界：`top = 0`、`bottom = m - 1`、`left = 0`、`right = n - 1`。

当 `top <= bottom && left <= right` 时，按顺时针依次遍历当前最外圈：
1. **顶边**：`j` 从 `left` 到 `right`，访问 `mat[top][j]`，完成后 `top++`；
2. **右边**：`i` 从 `top` 到 `bottom`，访问 `mat[i][right]`，完成后 `right--`；
3. **底边**：**先判断 `top <= bottom`**，再令 `j` 从 `right` 到 `left` 访问 `mat[bottom][j]`，完成后 `bottom--`；
4. **左边**：**先判断 `left <= right`**，再令 `i` 从 `bottom` 到 `top` 访问 `mat[i][left]`，完成后 `left++`。

**易错点**：对于单行矩阵（$1 \times n$）或最后仅剩一行/一列的非方阵，若遗漏第 3、4 步前的边界检查，会重复输出同一行或同一列的元素。

## 复杂度分析

- 时间复杂度：$O(m \cdot n)$，每个元素恰好访问一次。
- 空间复杂度：$O(1)$（不计输入矩阵与输出序列存储）。
