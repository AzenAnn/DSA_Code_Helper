# P0150 座位预约管理系统 - 题解

## 思路分析

需要动态维护一个整数集合，支持“取出并删除最小值”和“重新插入元素”，这正是**小根堆**（`priority_queue<int, vector<int>, greater<int>>`）的经典场景。

### 延迟分配优化
若初始时把 $1 \dots n$ 全部压入堆，当 $n$ 很大而 $q$ 很小时会有不必要的 $O(n \log n)$ 开销。更好的做法是：
- 维护尚未分配过的最小编号 `nextSeat = 1`；
- 维护小根堆 `freed`，专门存放所有被 `unreserve` 释放回来的座位（由于它们都曾被分配过，必然满足 `< nextSeat`）。
- 执行 `reserve` 时：
  - 若 `freed` 非空，堆顶一定是全局最小可预约座位，弹出并返回；
  - 否则返回 `nextSeat++`。
- 执行 `unreserve x` 时：直接将 `x` 压入 `freed`。

## 常见易错点

- C++ `priority_queue<int>` 默认是**大根堆**，定义小根堆必须写全三个模板参数：`priority_queue<int, vector<int>, greater<int>>`。
- 注意每次 `unreserve` 操作不产生输出，仅 `reserve` 操作需要输出结果。

## 复杂度分析

- **时间复杂度**：每次 `reserve` / `unreserve` 均为 $O(\log q)$，总时间复杂度 $O(q \log q)$。
- **空间复杂度**：$O(q)$。
