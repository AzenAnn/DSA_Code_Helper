# @ds-problem: 05_array_glist/P04_matrix_rotate_90
import sys


def main() -> None:
    tokens = sys.stdin.read().split()
    if len(tokens) < 2:
        return
    it = iter(tokens)
    n = int(next(it))
    m = int(next(it))
    mat = [[int(next(it)) for _ in range(m)] for _ in range(n)]

    # TODO: 输出矩阵 mat 顺时针旋转 90 度后的 m x n 矩阵
    _ = mat


if __name__ == "__main__":
    main()
