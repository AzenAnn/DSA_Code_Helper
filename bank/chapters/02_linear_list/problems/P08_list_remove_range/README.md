# P0208 删除单链表值在 [mink, maxk] 内的结点

- 难度：easy
- 考频：high
- 评测模式：函数模式 (Harness)
- 考点：`K02-02`（单链表虚拟头结点、按条件删除并释放结点）

## 题目描述

给定一个**不带头结点**的单链表首结点指针 `head`（结点值不一定有序）以及两个整数 `mink`、`maxk`。请你删除链表中所有满足 `mink <= val <= maxk` 的结点并释放其内存，保持其余结点的相对顺序不变，返回删除后的新表头指针。

单链表结点定义如下：

```cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
```

你需要实现函数：

```cpp
ListNode* removeRange(ListNode* head, int mink, int maxk);
```

> **注意**：本题为函数评测模式，**请勿在提交文件中编写 `main()` 函数**。评测驱动（Harness）会自动建表、调用 `removeRange(head, mink, maxk)` 并输出剩余链表。

## 测试输入格式（供本地理解样例）

第一行三个整数 $n, \text{mink}, \text{maxk}$，分别表示链表结点数与闭区间端点。

第二行 $n$ 个整数，依次表示链表结点值（当 $n = 0$ 时为空链表）。

## 测试输出格式

评测驱动输出删除后的链表结点值，以单个空格分隔；若链表为空，输出 `EMPTY`。

## 样例输入 1

```
7 3 6
1 3 4 2 6 7 5
```

## 样例输出 1

```
1 2 7
```

## 样例输入 2

```
4 1 10
2 5 8 10
```

## 样例输出 2

```
EMPTY
```

## 数据范围与提示

- $0 \le n \le 40000$
- $-10^9 \le \text{val}, \text{mink}, \text{maxk} \le 10^9$
- **实现建议**：在栈上创建一个虚拟头结点（哨兵）`ListNode dummy(0, head)`，用前驱指针 `cur = &dummy` 统一处理表头与中间/表尾结点的删除。
- **常见易错点**：
  1. 连续多个结点都满足删除条件时，删除 `cur->next` 后**不能**将 `cur` 向后移动，否则会漏删紧邻的下一个结点；
  2. 被删除的结点应先断链再 `delete` 释放内存，避免访问悬空指针；
  3. 注意所有结点都被删除时应返回 `nullptr`，以及 `mink > maxk` 时无需删除任何结点。
