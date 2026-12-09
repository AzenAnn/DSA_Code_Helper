# @ds-problem: 05_array_glist/P08_lc1260_shift_2d_grid
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    m, n, k = next(it), next(it), next(it)
    grid = [[next(it) for _ in range(n)] for _ in range(m)]

    # TODO: 计算迁移 k 次后的网格并输出
    _ = (k, grid)


if __name__ == "__main__":
    main()
