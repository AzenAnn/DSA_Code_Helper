# P0134 反转字符串

- 难度：easy
- 考频：medium
- 评测模式：标准输入输出 (stdio)
- 考点：`K01-01`、`K04-02`（`std::reverse` / 双指针原地反转）
- 来源：[力扣 344 反转字符串](https://leetcode.cn/problems/reverse-string/)

## 题目描述

给定一个非空字符串 $s$，请你将其**原地反转**后输出。

要求使用 $O(1)$ 额外空间完成反转（如 `std::reverse` 或左右双指针交换）。

## 输入格式

输入共一行，包含一个非空字符串 $s$，由可见 ASCII 字符及空格组成，保证**首尾不含空格**（请使用整行读入 `getline`）。

## 输出格式

输出一行，为反转后的字符串。

## 样例输入 1

```
hello
```

## 样例输出 1

```
olleh
```

## 样例输入 2

```
Hannah
```

## 样例输出 2

```
hannaH
```

## 数据范围与提示

- $1 \le |s| \le 10^5$
- $s$ 中所有字符均为可打印 ASCII 字符（ASCII 码 $32 \sim 126$），且首尾字符不为空格
- **实现提示**：
  - 使用 `getline(cin, s)` 读入整行（若在 Windows 下测试，注意去除末尾可能存在的 `'\r'`）；
  - 可直接调用 `<algorithm>` 中的 `reverse(s.begin(), s.end())`，或用双指针 `for (size_t l = 0, r = s.size() - 1; l < r; ++l, --r) swap(s[l], s[r]);` 实现原地反转。
- **头文件提示**：禁用万能头文件，请使用 `<algorithm>`、`<iostream>`、`<string>`。
