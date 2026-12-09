# @ds-problem: 05_array_glist/P02_spiral_matrix
import sys


def spiral_order(mat: list[list[int]]) -> list[int]:
    # TODO: 维护四条边界顺时针螺旋遍历矩阵
    _ = mat
    return []


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    m, n = next(it), next(it)
    mat = [[next(it) for _ in range(n)] for _ in range(m)]
    res = spiral_order(mat)
    sys.stdout.write(" ".join(map(str, res)) + "\n")


if __name__ == "__main__":
    main()
