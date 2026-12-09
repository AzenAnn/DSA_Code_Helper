# P0211 反转单链表指定区间 [left, right]

- 难度：medium
- 考频：high
- 评测模式：函数模式 (Harness)
- 考点：`K02-02`（单链表虚拟头结点、一趟头插法局部逆置）

## 题目描述

给定一个**不带头结点**的单链表首结点指针 `head` 以及两个整数 `left` 和 `right`（1-indexed，当链表非空时满足 $1 \le \text{left} \le \text{right} \le n$）。请你**原地反转**从位置 `left` 到位置 `right` 的链表结点，并返回反转后的链表头指针。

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
ListNode* reverseBetween(ListNode* head, int left, int right);
```

> **注意**：本题为函数评测模式，**请勿在提交文件中编写 `main()` 函数**。评测驱动（Harness）会自动建表、调用 `reverseBetween(head, left, right)` 并输出结果链表。

## 测试输入格式（供本地理解样例）

第一行三个整数 $n, \text{left}, \text{right}$，分别表示链表长度与待反转的 1-indexed 区间端点。

第二行 $n$ 个整数，依次表示链表结点值（当 $n = 0$ 时为空链表）。

## 测试输出格式

评测驱动输出局部反转后的链表结点值，以单个空格分隔；若链表为空，输出 `EMPTY`。

## 样例输入 1

```
5 2 4
1 2 3 4 5
```

## 样例输出 1

```
1 4 3 2 5
```

## 样例输入 2

```
1 1 1
5
```

## 样例输出 2

```
5
```

## 数据范围与提示

- $0 \le n \le 45000$
- 当 $n > 0$ 时，$1 \le \text{left} \le \text{right} \le n$；当 $n = 0$ 时，$\text{left} = \text{right} = 0$
- $-10^9 \le \text{val} \le 10^9$
- **一次遍历头插法（穿针引线）**：
  1. 建立虚拟头结点 `ListNode dummy(0, head)`，统一处理 `left == 1` 的情况；
  2. 将 `pre` 向前移动 `left - 1` 步，使其指向第 `left` 个结点的前驱，令 `cur = pre->next`；
  3. 重复 `right - left` 次：将 `nxt = cur->next` 摘下并头插到 `pre` 之后（`cur->next = nxt->next; nxt->next = pre->next; pre->next = nxt;`）。
- **常见易错点**：忘记使用虚拟头结点导致 `left == 1` 时头指针未更新，或未处理空表/`left == right` 边界。
