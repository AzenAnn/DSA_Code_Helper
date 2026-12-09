# @ds-problem: 05_array_glist/P15_luogu_p1939
import sys

MOD = 10**9 + 7


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    _ = (t, MOD)
    # TODO: 用 3x3 矩阵快速幂回答 T 组询问
    pass


if __name__ == "__main__":
    main()
