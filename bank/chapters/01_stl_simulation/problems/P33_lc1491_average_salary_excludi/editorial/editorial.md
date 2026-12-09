# P0133 去掉最低工资和最高工资后的工资平均值 - 题解

## 思路分析

1. 利用 STL 数值与极值算法：
   - `long long sum = accumulate(salary.begin(), salary.end(), 0LL);`（注意第 3 个参数写 `0LL`，养成累加防溢出的习惯）；
   - `int mn = *min_element(salary.begin(), salary.end());`
   - `int mx = *max_element(salary.begin(), salary.end());`
2. 去掉最低和最高工资后的平均值为 `static_cast<double>(sum - mn - mx) / (n - 2)`。
3. 使用 `cout << fixed << setprecision(5) << ans << '\n';` 输出，满足 $10^{-5}$ 误差容限要求。

## 复杂度分析

- **时间复杂度**：$O(n)$。
- **空间复杂度**：$O(n)$。
