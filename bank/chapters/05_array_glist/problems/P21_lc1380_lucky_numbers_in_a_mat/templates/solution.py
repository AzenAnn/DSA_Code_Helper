# @ds-problem: 05_array_glist/P21_lc1380_lucky_numbers_in_a_mat
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m, n = int(data[0]), int(data[1])
    _ = (m, n)
    # TODO: 读取 m x n 矩阵，输出所有幸运数或 NONE
    pass


if __name__ == "__main__":
    main()
