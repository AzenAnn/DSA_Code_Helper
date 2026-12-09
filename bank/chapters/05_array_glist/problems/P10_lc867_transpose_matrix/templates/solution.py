# @ds-problem: 05_array_glist/P10_lc867_transpose_matrix
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    m, n = next(it), next(it)
    matrix = [[next(it) for _ in range(n)] for _ in range(m)]

    # TODO: 构造并输出 matrix 的转置矩阵（n 行 m 列）
    _ = matrix


if __name__ == "__main__":
    main()
