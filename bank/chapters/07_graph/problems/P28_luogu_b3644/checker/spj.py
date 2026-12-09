#!/usr/bin/env python3
"""Special Judge for P0728 (Luogu B3644 Topological Sort)."""

import sys


def fail(msg: str) -> None:
    sys.stderr.write(msg + "\n")
    sys.exit(1)


def main() -> None:
    if len(sys.argv) < 4:
        fail("SPJ 参数不足")

    input_path, _, actual_path = sys.argv[1], sys.argv[2], sys.argv[3]
    try:
        in_tokens = open(input_path, "r", encoding="utf-8").read().split()
        act_tokens = open(actual_path, "r", encoding="utf-8").read().split()
    except OSError as exc:
        fail(f"SPJ 读取文件失败: {exc}")

    n = int(in_tokens[0])
    edges = []
    idx = 1
    for u in range(1, n + 1):
        while idx < len(in_tokens):
            v = int(in_tokens[idx])
            idx += 1
            if v == 0:
                break
            edges.append((u, v))

    if len(act_tokens) != n:
        fail(f"输出长度错误：期望 {n} 个整数，实际 {len(act_tokens)} 个")

    pos = [-1] * (n + 1)
    for i, tok in enumerate(act_tokens):
        try:
            v = int(tok)
        except ValueError:
            fail(f"非法整数: {tok!r}")
        if v < 1 or v > n:
            fail(f"编号越界: {v}")
        if pos[v] != -1:
            fail(f"成员 {v} 重复出现")
        pos[v] = i

    for u, v in edges:
        if pos[u] >= pos[v]:
            fail(f"违反辈分约束 {u} -> {v}：{u} 在第 {pos[u] + 1} 位，{v} 在第 {pos[v] + 1} 位")

    sys.exit(0)


if __name__ == "__main__":
    main()
