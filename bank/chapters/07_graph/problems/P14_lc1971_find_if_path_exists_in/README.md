# P0714 寻找图中是否存在路径

- 难度：简单 (`easy`)
- 考频：中频 (`medium`)
- 评测模式：标准输入输出 (`stdio`，支持 C++ / Python)
- 考点：`K07-01`、`K07-02`
- 来源：[力扣 1971 寻找图中是否存在路径](https://leetcode.cn/problems/find-if-path-exists-in-graph/)

## 题目描述

给定一个包含 $n$ 个顶点（编号 $0 \sim n - 1$）和 $m$ 条**无向边**的图，以及给定的起点 `source` 和终点 `destination`。

请你判断从顶点 `source` 出发，是否存在一条有效路径可以到达顶点 `destination`。

## 输入格式

- 第 1 行：四个整数 $n, m, 	ext{source}, 	ext{destination}$（$1 \le n \le 2 	imes 10^5$，$0 \le m \le 2 	imes 10^5$，$0 \le 	ext{source}, 	ext{destination} < n$）；
- 接下来 $m$ 行：每行两个整数 $u, v$（$0 \le u, v < n$），表示顶点 $u$ 与顶点 $v$ 之间有一条无向边。

## 输出格式

- 若存在从 `source` 到 `destination` 的有效路径，输出一行 `YES`；
- 否则输出一行 `NO`。

## 样例输入 1

```text
3 3 0 2
0 1
1 2
2 0
```

## 样例输出 1

```text
YES
```

## 样例输入 2

```text
6 5 0 5
0 1
0 2
3 5
5 4
4 3
```

## 样例输出 2

```text
NO
```

## 数据范围与提示

- $1 \le n \le 2 	imes 10^5$，$0 \le m \le 2 	imes 10^5$（本题评测数据单文件控制在 200 KB 以内）；
- 特别注意边界情况：当 `source == destination` 时，即使 $m = 0$ 也默认存在路径（输出 `YES`）；
- 本题可用 **并查集（Union-Find）** 合并所有无向边后检查 `find(source) == find(destination)`，也可以直接从 `source` 出发做一次 **BFS** 判断能否访问到 `destination`；
- 请勿使用 `<bits/stdc++.h>`，按需引入 `<iostream>`、`<numeric>`、`<vector>`。
