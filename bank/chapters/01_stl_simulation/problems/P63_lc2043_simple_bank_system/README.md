# P0163 简易银行系统

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-03`、`K00-01`（命令解析、边界校验、`long long` 防溢出）
- 原题链接：[力扣 2043 简易银行系统](https://leetcode.cn/problems/simple-bank-system/)

## 题目描述

银行共有 $n$ 个账户，编号从 $1$ 到 $n$，第 $i$ 个账户的初始余额为 `balance[i]`。

接下来会依次收到 $q$ 条交易指令，指令共有三种：
1. `TRANSFER account1 account2 money`：从编号为 `account1` 的账户向编号为 `account2` 的账户转帐 `money` 元。
   - **合法条件**：`account1` 和 `account2` 均在 $[1, n]$ 范围内，且 `account1` 当前余额 $\ge \text{money}$。
   - 合法时扣减 `account1` 余额并增加 `account2` 余额（注意：允许自己给自己转账，只要账户有效且余额足够即为合法），输出 `true`；否则不做任何修改，输出 `false`。
2. `DEPOSIT account money`：向编号为 `account` 的账户存款 `money` 元。
   - **合法条件**：`account` 在 $[1, n]$ 范围内。
   - 合法时增加余额并输出 `true`；否则输出 `false`。
3. `WITHDRAW account money`：从编号为 `account` 的账户取款 `money` 元。
   - **合法条件**：`account` 在 $[1, n]$ 范围内且该账户当前余额 $\ge \text{money}$。
   - 合法时扣减余额并输出 `true`；否则输出 `false`。

## 输入格式

第一行包含两个正整数 $n$ 和 $q$，分别表示账户数量和交易指令条数。

第二行包含 $n$ 个非负整数 `balance[1..n]`，表示各账户初始余额。

接下来 $q$ 行，每行给出一条交易指令（`TRANSFER`、`DEPOSIT` 或 `WITHDRAW` 及其参数）。

## 输出格式

共 $q$ 行，每行输出 `true` 或 `false`，表示对应交易是否成功执行。

## 样例输入 1

```
5 5
10 100 20 50 30
WITHDRAW 3 10
TRANSFER 5 1 20
DEPOSIT 5 20
TRANSFER 3 4 15
WITHDRAW 10 50
```

## 样例输出 1

```
true
true
true
false
false
```

### 样例解释

1. 账户 3 余额 20，取款 10 后变为 10，返回 `true`；
2. 账户 5 转 20 给账户 1，余额分别变为 10 和 30，返回 `true`；
3. 账户 5 存 20 后变为 30，返回 `true`；
4. 账户 3 当前余额仅 10，无法转账 15，返回 `false`；
5. 账户 10 不存在，返回 `false`。

## 数据范围与提示

- $1 \le n \le 10^5$，$1 \le q \le 10^5$
- $0 \le \text{balance}[i], \text{money} \le 10^{12}$
- 交易指令中的账户编号可能 $\le 0$ 或 $> n$
- **易错点**：金额最高达 $10^{12}$，多次存款叠加可能达到 $10^{16}$，必须使用 64 位整数 `long long` 存储余额和金额！
