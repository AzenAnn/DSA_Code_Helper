# P0210 环形链表检测与环入口定位

- 难度：medium
- 考频：high
- 评测模式：函数模式 (Harness)
- 考点：`K02-02`（Floyd 快慢指针判环、数学推导定位环入口）

## 题目描述

给定一个不带头结点的单链表头指针 `head`，判断链表中是否存在环：

- 如果链表中存在环，返回**入环的第一个结点指针**；
- 如果链表中不存在环，返回 `nullptr`。

要求**不得修改链表结构**，尽量使用 $O(1)$ 额外空间实现。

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
ListNode* detectCycle(ListNode* head);
```

> **注意**：本题为函数评测模式，**请勿在提交文件中编写 `main()` 函数**。评测驱动（Harness）会自动建表、按 `pos` 构环、调用 `detectCycle(head)` 比对返回指针下标并安全拆环释放内存。

## 测试输入格式（供本地理解样例）

第一行两个整数 $n, \text{pos}$，表示结点数与尾结点 `next` 指向的目标结点下标（0-indexed）。若 $\text{pos} = -1$ 表示无环；若 $0 \le \text{pos} < n$ 表示尾结点的 `next` 指向第 `pos` 个结点。

第二行 $n$ 个整数，依次表示各结点的值（$n = 0$ 时为空链表）。

## 测试输出格式

评测驱动输出 `detectCycle(head)` 返回的结点对应的 0-indexed 下标；若返回 `nullptr` 则输出 `-1`。

## 样例输入 1

```
4 1
3 2 0 -4
```

## 样例输出 1

```
1
```

## 样例输入 2

```
3 -1
1 2 3
```

## 样例输出 2

```
-1
```

## 数据范围与提示

- $0 \le n \le 45000$
- $-1 \le \text{pos} < n$
- $-10^9 \le \text{val} \le 10^9$（注意：不同结点的值可能完全相同，必须通过**结点地址/快慢指针**定位，不可依赖值判重）
- **Floyd 判圈算法**：
  1. 令 `slow = head, fast = head`，每次 `slow` 走 1 步、`fast` 走 2 步；
  2. 若 `fast == nullptr || fast->next == nullptr`，则无环返回 `nullptr`；
  3. 若 `slow == fast` 相遇，则令新指针 `ptr = head`，之后 `ptr` 与 `slow` 每次各走 1 步，二者再次相遇处即为环入口结点。
