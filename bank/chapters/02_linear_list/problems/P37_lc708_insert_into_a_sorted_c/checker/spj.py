#!/usr/bin/env python3
"""Special Judge for P0237 (LC 708 Insert into a Sorted Circular Linked List).

Protocol: spj.py <input_path> <expected_path> <actual_path>
Exit code 0 = AC, non-zero = WA.
"""

import sys


def fail(msg: str) -> None:
    sys.stderr.write(msg + "\n")
    sys.exit(1)


def main() -> None:
    if len(sys.argv) < 4:
        fail("SPJ 参数不足")
    input_path, actual_path = sys.argv[1], sys.argv[3]
    try:
        in_toks = open(input_path, "r", encoding="utf-8").read().split()
        act_toks = open(actual_path, "r", encoding="utf-8").read().split()
    except OSError as exc:
        fail(f"读取文件失败: {exc}")

    if len(in_toks) < 2:
        fail("输入格式异常")
    n = int(in_toks[0])
    insert_val = int(in_toks[1])
    orig = [int(x) for x in in_toks[2 : 2 + n]]

    if len(act_toks) != n + 1:
        fail(f"输出结点个数错误：期望 {n + 1}，实际 {len(act_toks)}")
    try:
        act = [int(x) for x in act_toks]
    except ValueError:
        fail("输出包含非整数内容")

    if n == 0:
        if act != [insert_val]:
            fail(f"空链表插入结果错误：期望 [{insert_val}]，实际 {act}")
        sys.exit(0)

    if act[0] != orig[0]:
        fail(f"输出未从原入口结点 head({orig[0]}) 开始，实际首元素为 {act[0]}")

    # Check circular non-decreasing property: at most 1 drop
    m = n + 1
    drops = 0
    for i in range(m):
        if act[i] > act[(i + 1) % m]:
            drops += 1
            if drops > 1:
                fail(f"输出不是循环非降序序列（发现多处下降，例如位置 {i} 的 {act[i]} -> {act[(i+1)%m]}）")

    # Check act is orig with exactly one insert_val inserted at some index in [1..n]
    k = n
    for i in range(1, n):
        if act[i] != orig[i]:
            k = i
            break
    if act[k] != insert_val or act[k + 1 :] != orig[k:]:
        fail("输出不是在原循环链表中仅插入一个 insertVal 所得的结果")

    sys.exit(0)


if __name__ == "__main__":
    main()
