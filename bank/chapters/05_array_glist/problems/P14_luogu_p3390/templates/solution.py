# @ds-problem: 05_array_glist/P14_luogu_p3390
import sys

MOD = 10**9 + 7


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    _ = (n, k, MOD)
    # TODO: 读取 n x n 矩阵，计算 A^k mod MOD 并输出
    pass


if __name__ == "__main__":
    main()
