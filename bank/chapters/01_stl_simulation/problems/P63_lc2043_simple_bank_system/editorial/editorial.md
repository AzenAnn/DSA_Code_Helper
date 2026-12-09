# P0163 简易银行系统 - 题解

## 思路分析

1. **1-indexed 余额数组**：开辟 `vector<long long> bal(n + 1)` 存储 1 到 $n$ 号账户余额，使用 64 位整数避免金额超过 `int` 上限 $2.14 \times 10^9$ 发生溢出。
2. **统一账户校验函数**：封装 `valid(id) = (id >= 1 && id <= n)`，在每次操作前先检查编号合法性，防止数组越界。
3. **按指令分支处理**：
   - `TRANSFER a1 a2 m`：仅当 `valid(a1) && valid(a2) && bal[a1] >= m` 时执行 `bal[a1] -= m; bal[a2] += m;` 并输出 `true`。该写法自然兼容 `a1 == a2`（自转账）。
   - `DEPOSIT a m`：仅当 `valid(a)` 时加钱并输出 `true`。
   - `WITHDRAW a m`：仅当 `valid(a) && bal[a] >= m` 时扣钱并输出 `true`。

## 复杂度分析

- **时间复杂度**：每次操作 $O(1)$，总体 $O(n + q)$。
- **空间复杂度**：$O(n)$。
