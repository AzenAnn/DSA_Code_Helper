#!/usr/bin/env python3
"""Special Judge for P0213 (LC 922 Sort Array By Parity II).

Protocol: spj.py <input_path> <expected_path> <actual_path>
Exit code 0 = AC, non-zero = WA.
"""

from collections import Counter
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

    if not in_toks:
        fail("输入文件为空")
    n = int(in_toks[0])
    inp = [int(x) for x in in_toks[1 : 1 + n]]

    if len(act_toks) != n:
        fail(f"输出元素个数错误：期望 {n} 个，实际 {len(act_toks)} 个")

    act = []
    for i, tok in enumerate(act_toks):
        try:
            v = int(tok)
        except ValueError:
            fail(f"第 {i} 位输出不是合法整数: {tok!r}")
        if (v & 1) != (i & 1):
            fail(f"下标 {i} 奇偶性不匹配：下标为 {'奇数' if i & 1 else '偶数'}，但输出值为 {v}")
        act.append(v)

    if Counter(act) != Counter(inp):
        fail("输出数组不是输入数组的有效排列（元素多重集不一致）")

    sys.exit(0)


if __name__ == "__main__":
    main()
