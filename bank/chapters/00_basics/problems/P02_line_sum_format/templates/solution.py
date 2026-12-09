# @ds-problem: 00_basics/P02_line_sum_format
import sys


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    n = int(lines[0].strip())
    out = []
    for i in range(1, n + 1):
        line = lines[i] if i < len(lines) else ""
        # TODO: 切分当前行整数，计算 cnt, total, avg 并格式化输出
        out.append("0 0 0.00")
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
