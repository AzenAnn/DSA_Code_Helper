#!/usr/bin/env python3
"""Special Judge for P0701 (DAG Topological Sort).

Protocol: spj.py <input_path> <expected_path> <actual_path>
Exit code 0 = AC, non-zero = WA (diagnostic printed to stderr).
"""

import sys


def fail(msg: str) -> None:
    sys.stderr.write(msg + "\n")
    sys.exit(1)


def main() -> None:
    if len(sys.argv) < 4:
        fail("SPJ 参数不足，期望: spj.py <input> <expected> <actual>")

    input_path, expected_path, actual_path = sys.argv[1], sys.argv[2], sys.argv[3]

    try:
        with open(input_path, "r", encoding="utf-8") as f:
            in_tokens = f.read().split()
        with open(expected_path, "r", encoding="utf-8") as f:
            exp_tokens = f.read().split()
        with open(actual_path, "r", encoding="utf-8") as f:
            act_tokens = f.read().split()
    except OSError as exc:
        fail(f"SPJ 读取文件失败: {exc}")

    if len(in_tokens) < 2:
        fail("输入文件格式非法")

    n = int(in_tokens[0])
    m = int(in_tokens[1])
    if len(in_tokens) < 2 + 2 * m:
        fail("输入文件边数与数据长度不匹配")

    edges = []
    idx = 2
    for _ in range(m):
        u = int(in_tokens[idx])
        v = int(in_tokens[idx + 1])
        edges.append((u, v))
        idx += 2

    if not act_tokens:
        fail("程序输出为空")

    expected_cycle = (len(exp_tokens) == 1 and exp_tokens[0] == "-1")

    if expected_cycle:
        if len(act_tokens) == 1 and act_tokens[0] == "-1":
            sys.exit(0)
        fail(f"有向图存在环，期望输出 -1，但实际输出了 {len(act_tokens)} 个 Token（首项: {act_tokens[0]}）")

    if len(act_tokens) == 1 and act_tokens[0] == "-1":
        fail("该图是合法的有向无环图（DAG），存在拓扑序列，但程序误判输出了 -1")

    if len(act_tokens) != n:
        fail(f"输出顶点数量错误：期望 {n} 个，实际 {len(act_tokens)} 个")

    pos = [-1] * (n + 1)
    for i, tok in enumerate(act_tokens):
        try:
            v = int(tok)
        except ValueError:
            fail(f"第 {i + 1} 个输出不是合法整数: {tok!r}")
        if v < 1 or v > n:
            fail(f"第 {i + 1} 个顶点编号 {v} 超出范围 [1, {n}]")
        if pos[v] != -1:
            fail(f"顶点 {v} 在输出序列中重复出现（第 {pos[v] + 1} 位与第 {i + 1} 位）")
        pos[v] = i

    for u, v in edges:
        if pos[u] >= pos[v]:
            fail(
                f"违反有向边约束 {u} -> {v}：顶点 {u} 出现在第 {pos[u] + 1} 位，"
                f"顶点 {v} 出现在第 {pos[v] + 1} 位"
            )

    sys.exit(0)


if __name__ == "__main__":
    main()
