# @ds-problem: 00_basics/P09_luogu_p1305
import sys


def main() -> None:
    lines = sys.stdin.read().split()
    if not lines:
        return
    n = int(lines[0])
    nodes = lines[1 : 1 + n]
    # TODO: 建树并输出先序遍历序列
    _ = nodes


if __name__ == "__main__":
    main()
