#!/usr/bin/env python3
"""Special Judge for P0808 (LCCI 17.14 Smallest K Numbers)."""

import sys


def fail(msg: str) -> None:
    sys.stderr.write(msg + "\n")
    sys.exit(1)


def main() -> None:
    if len(sys.argv) < 4:
        fail("SPJ 参数不足")

    input_path, expected_path, actual_path = sys.argv[1], sys.argv[2], sys.argv[3]
    try:
        in_tokens = open(input_path, "r", encoding="utf-8").read().split()
        exp_tokens = open(expected_path, "r", encoding="utf-8").read().split()
        act_tokens = open(actual_path, "r", encoding="utf-8").read().split()
    except OSError as exc:
        fail(f"SPJ 读取文件失败: {exc}")

    k = int(in_tokens[1])
    if len(act_tokens) != k:
        fail(f"输出元素个数错误：期望 {k} 个，实际 {len(act_tokens)} 个")

    try:
        exp_nums = sorted(int(x) for x in exp_tokens)
        act_nums = sorted(int(x) for x in act_tokens)
    except ValueError as exc:
        fail(f"输出包含非整数: {exc}")

    if act_nums != exp_nums:
        fail("输出的 k 个数排序后与最小的 k 个数不匹配")

    sys.exit(0)


if __name__ == "__main__":
    main()
