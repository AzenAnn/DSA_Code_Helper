# P0313 三合一共享栈

- 难度：简单 (`easy`)
- 考频：中频 (`medium`)
- 评测模式：标准输入输出 (`stdio`)
- 考点：`K03-01`（共享栈：单个数组划分实现多栈）
- 原题链接：[力扣 面试题 03.01 三合一](https://leetcode.cn/problems/three-in-one-lcci/)

## 题目描述

请你只使用**一个一维定长数组**来实现 3 个相互独立的栈（编号为 `0`、`1`、`2`），每个栈的最大容量均为 `stackSize`。

你需要依次处理 $q$ 条操作指令，指令分为以下 4 种：
1. `push stackNum value`：将整数 `value` 压入 `stackNum` 号栈；若该栈已满（元素个数等于 `stackSize`），则**忽略**本次压栈操作（不产生输出）。
2. `pop stackNum`：弹出并输出 `stackNum` 号栈的栈顶元素；若该栈为空，则输出 `-1`。
3. `peek stackNum`：查看并输出 `stackNum` 号栈的栈顶元素（不弹出）；若该栈为空，则输出 `-1`。
4. `isEmpty stackNum`：若 `stackNum` 号栈为空输出 `true`，否则输出 `false`。

## 输入格式

- 第 1 行包含两个整数 `stackSize` 和 $q$，分别表示每个栈的容量与操作总数。
- 接下来 $q$ 行，每行给出一条操作指令，格式为 `push s v`、`pop s`、`peek s` 或 `isEmpty s`。

## 输出格式

- 对于每条 `pop`、`peek` 和 `isEmpty` 指令，依次输出一行结果。

## 样例输入 1

```
1 6
push 0 1
push 0 2
pop 0
pop 0
pop 0
isEmpty 0
```

## 样例输出 1

```
1
-1
-1
true
```

## 数据范围与提示

- $0 \le \text{stackSize} \le 10^4$
- $1 \le q \le 15000$
- $s \in \{0, 1, 2\}$，$0 \le v \le 10^9$
- **易错提醒**：
  1. 当 `stackSize == 0` 时，三个栈的容量均为 0，任何 `push` 都会被忽略；
  2. 使用单个数组 `data[3 * stackSize]` 时，第 `s` 号栈占据区间 `[s * stackSize, (s + 1) * stackSize)`，下标换算切勿越界或串栈；
  3. 栈满时 `push` 是**静默忽略**，不可覆盖栈顶元素。
