#!/usr/bin/env python3
"""Special Judge for P0729 (LeetCode 210 Course Schedule II)."""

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

    n = int(in_tokens[0])
    m = int(in_tokens[1])
    prereqs = []
    idx = 2
    for _ in range(m):
        a = int(in_tokens[idx])
        b = int(in_tokens[idx + 1])
        prereqs.append((a, b))
        idx += 2

    if not act_tokens:
        fail("程序输出为空")

    expected_impossible = (len(exp_tokens) == 1 and exp_tokens[0] == "-1")
    if expected_impossible:
        if len(act_tokens) == 1 and act_tokens[0] == "-1":
            sys.exit(0)
        fail("存在循环先修依赖，期望输出 -1")

    if len(act_tokens) == 1 and act_tokens[0] == "-1":
        fail("存在合法修课顺序，但程序误判输出 -1")

    if len(act_tokens) != n:
        fail(f"输出课程数量错误：期望 {n}，实际 {len(act_tokens)}")

    pos = [-1] * n
    for i, tok in enumerate(act_tokens):
        try:
            c = int(tok)
        except ValueError:
            fail(f"非法整数: {tok!r}")
        if c < 0 or c >= n:
            fail(f"课程编号 {c} 超出范围 [0, {n - 1}]")
        if pos[c] != -1:
            fail(f"课程 {c} 重复出现")
        pos[c] = i

    for a, b in prereqs:
        if pos[b] >= pos[a]:
            fail(f"违反先修关系：课程 {b} 必须在课程 {a} 之前学习")

    sys.exit(0)


if __name__ == "__main__":
    main()
