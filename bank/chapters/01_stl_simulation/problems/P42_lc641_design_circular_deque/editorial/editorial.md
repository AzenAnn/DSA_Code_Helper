# P0142 设计循环双端队列 - 题解

## 思路分析

本题有两种经典实现方式，均能做到所有操作严格 $O(1)$：

### 方法一：手写循环数组（机试推荐掌握）
采用“牺牲一个存储单元”区分队空与队满，开辟长度为 `cap = k + 1` 的数组 `buf`，维护队头下标 `front`（指向当前队头元素）与队尾下标 `rear`（指向下一个待写入的空位）：
- 队空条件：`front == rear`
- 队满条件：`(rear + 1) % cap == front`
- 队头插入：`front = (front - 1 + cap) % cap; buf[front] = value;`
- 队尾插入：`buf[rear] = value; rear = (rear + 1) % cap;`
- 队头删除：`front = (front + 1) % cap;`
- 队尾删除：`rear = (rear - 1 + cap) % cap;`
- 取队头：`buf[front]`；取队尾：`buf[(rear - 1 + cap) % cap]`。

### 方法二：STL `std::deque` 速写
在机试实战中，也可以直接用 `std::deque<int>` 配合容量上限 `k`（`dq.size() == k` 判满）实现 `push_front`、`push_back`、`pop_front`、`pop_back`、`front`、`back`，代码极简且零越界风险。

## 复杂度分析
- **时间复杂度**：每种操作均为 $O(1)$，总体 $O(q)$。
- **空间复杂度**：$O(k)$。
