# @ds-problem: 05_array_glist/P03_sparse_matrix_add
import sys


def main() -> None:
    tokens = sys.stdin.read().split()
    if len(tokens) < 4:
        return
    it = iter(tokens)
    rows = int(next(it))
    cols = int(next(it))
    ta = int(next(it))
    mat_a = [(int(next(it)), int(next(it)), int(next(it))) for _ in range(ta)]
    tb = int(next(it))
    mat_b = [(int(next(it)), int(next(it)), int(next(it))) for _ in range(tb)]

    # TODO: 使用双指针归并 mat_a 和 mat_b，抵消和为 0 的项，输出 rows cols tc 及结果三元组
    _ = (rows, cols, mat_a, mat_b)


if __name__ == "__main__":
    main()
