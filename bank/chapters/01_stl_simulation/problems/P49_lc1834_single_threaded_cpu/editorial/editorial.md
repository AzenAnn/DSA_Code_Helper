# P0149 单线程 CPU - 题解

## 思路分析

题目有两个维度的顺序约束：**何时入队**（按 `enqueueTime` 升序）与**何时执行**（已入队任务中按 `(processingTime, id)` 升序）。因此采用**离线排序 + 小根堆动态模拟**即可高效求解：

1. **记录原编号并排序**
   将所有任务保存为 `(enqueueTime, processingTime, id)`，按 `enqueueTime` 升序排序（相同则按 `id` 升序）。
2. **双指针 + 小根堆推进时间轴**
   维护当前时间 `cur`（`long long`）、待入队指针 `ptr` 以及小根堆 `pq`（存储 `(processingTime, id)`）：
   - 若 `pq` 为空且 `cur < tasks[ptr].enqueue`，说明 CPU 空闲，直接令 `cur = tasks[ptr].enqueue` 快进时间；
   - 将所有满足 `tasks[ptr].enqueue <= cur` 的任务全部压入小根堆 `pq`；
   - 弹出堆顶任务执行：记录其编号，并将 `cur += processingTime`。
3. 重复直到所有 $n$ 个任务执行完毕。

## 常见易错点

- **时间变量溢出**：`processingTime` 可达 $10^9$，累计总时间可达 $10^{14}$，`cur` 必须定义为 `long long`。
- **忘记保留原编号**：对任务数组排序后下标会变化，必须提前保存原始编号 `id`。
- **空闲快进条件写错**：只有当 `pq.empty()` 时才能快进 `cur`；若堆非空，应立刻执行堆中任务而非等待新任务。

## 复杂度分析

- **时间复杂度**：$O(n \log n)$，排序与堆操作均为 $O(n \log n)$。
- **空间复杂度**：$O(n)$。
