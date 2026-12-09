# @ds-problem: 05_array_glist/P11_luogu_b2105
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    n, m, k = next(it), next(it), next(it)
    a = [[next(it) for _ in range(m)] for _ in range(n)]
    b = [[next(it) for _ in range(k)] for _ in range(m)]

    # TODO: 计算矩阵乘积 C = A * B 并输出（n 行 k 列）
    _ = (a, b)


if __name__ == "__main__":
    main()
