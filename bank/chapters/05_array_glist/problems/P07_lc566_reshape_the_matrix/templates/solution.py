# @ds-problem: 05_array_glist/P07_lc566_reshape_the_matrix
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    m, n, r, c = next(it), next(it), next(it), next(it)
    mat = [[next(it) for _ in range(n)] for _ in range(m)]

    # TODO: 若 m * n == r * c 则输出重塑后的 r x c 矩阵，否则输出原矩阵
    _ = (r, c, mat)


if __name__ == "__main__":
    main()
