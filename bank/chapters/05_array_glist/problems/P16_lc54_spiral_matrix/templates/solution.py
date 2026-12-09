# @ds-problem: 05_array_glist/P16_lc54_spiral_matrix
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m, n = int(data[0]), int(data[1])
    _ = (m, n)
    # TODO: 读取 m x n 矩阵并按顺时针螺旋顺序输出
    pass


if __name__ == "__main__":
    main()
