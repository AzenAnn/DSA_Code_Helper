# P0515 矩阵加速（数列） - 题解

## 思路分析

对于三阶线性齐次递推 $a_x = a_{x-1} + a_{x-3}$，可以构造状态列向量并写出矩阵递推式：

$$
\begin{pmatrix}
a_x \\
a_{x-1} \\
a_{x-2}
\end{pmatrix}
=
\begin{pmatrix}
1 & 0 & 1 \\
1 & 0 & 0 \\
0 & 1 & 0
\end{pmatrix}
\begin{pmatrix}
a_{x-1} \\
a_{x-2} \\
a_{x-3}
\end{pmatrix}
$$

记转移矩阵为 $M$。
- 当 $n \le 3$ 时，直接返回 $a_n = 1$；
- 当 $n > 3$ 时，有
  $$\begin{pmatrix} a_n \\ a_{n-1} \\ a_{n-2} \end{pmatrix} = M^{n-3} \begin{pmatrix} a_3 \\ a_2 \\ a_1 \end{pmatrix} = M^{n-3} \begin{pmatrix} 1 \\ 1 \\ 1 \end{pmatrix}$$
  因此 $a_n$ 即为 $M^{n-3}$ 第 1 行三个元素之和对 $10^9 + 7$ 取模的结果。

使用固定大小的 `std::array<std::array<long long, 3>, 3>` 实现 $3 \times 3$ 矩阵快速幂，常数极小。

## 复杂度分析

- 时间复杂度：$O(T \cdot 3^3 \log n)$，每组询问仅约 $30$ 次 $3 \times 3$ 矩阵乘法。
- 空间复杂度：$O(1)$。
