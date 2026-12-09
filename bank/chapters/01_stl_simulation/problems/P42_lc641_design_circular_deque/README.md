# P0142 设计循环双端队列

- 难度：medium
- 考频：high
- 评测模式：标准输入输出 (stdio)
- 考点：`K03-01`（循环队列取模环绕、`std::deque` 双端操作）
- 原题链接：[力扣 641 设计循环双端队列](https://leetcode.cn/problems/design-circular-deque/)

## 题目描述

请你设计并实现一个最大容量为 $k$ 的**循环双端队列**，按顺序处理 $q$ 条操作指令并输出每条指令的返回值：

- `insertFront x`：将一个整数 $x$ 添加到双端队列头部。如果操作成功（队列未满），输出 `true`，否则输出 `false`。
- `insertLast x`：将一个整数 $x$ 添加到双端队列尾部。如果操作成功（队列未满），输出 `true`，否则输出 `false`。
- `deleteFront`：从双端队列头部删除一个元素。如果操作成功（队列非空），输出 `true`，否则输出 `false`。
- `deleteLast`：从双端队列尾部删除一个元素。如果操作成功（队列非空），输出 `true`，否则输出 `false`。
- `getFront`：输出双端队列头部元素。如果双端队列为空，输出 `-1`。
- `getRear`：输出双端队列尾部元素。如果双端队列为空，输出 `-1`。
- `isEmpty`：若双端队列为空，输出 `true`，否则输出 `false`。
- `isFull`：若双端队列已满（元素个数等于 $k$），输出 `true`，否则输出 `false`。

## 输入格式

第一行包含两个正整数 $k$ 和 $q$，分别表示循环双端队列的最大容量与操作总数。

接下来 $q$ 行，每行给出一条操作指令。

## 输出格式

输出共 $q$ 行，依次对应每条指令的返回结果（布尔值统一输出小写 `true` 或 `false`）。

## 样例输入 1

```
3 9
insertLast 1
insertLast 2
insertFront 3
insertFront 4
getRear
isFull
deleteLast
insertFront 4
getFront
```

## 样例输出 1

```
true
true
true
false
2
true
true
true
4
```

## 数据范围与提示

- $1 \le k \le 10^4$
- $1 \le q \le 2 	imes 10^4$
- $0 \le x \le 10^6$（元素值非负，`-1` 仅用于表示空队列查询）
- **手写循环数组要点**：开长度为 `cap = k + 1` 的数组（或单独维护 `cnt`），队头前移写成 `front = (front - 1 + cap) % cap`，防止 C++ 负数取模得到负下标。
