# @ds-problem: 05_array_glist/P09_luogu_b2106
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    n, m = next(it), next(it)
    a = [[next(it) for _ in range(m)] for _ in range(n)]

    # TODO: 输出 A 的转置矩阵（m 行 n 列）
    _ = a


if __name__ == "__main__":
    main()
