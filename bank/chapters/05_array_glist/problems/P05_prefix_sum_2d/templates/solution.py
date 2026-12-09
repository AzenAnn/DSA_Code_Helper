# @ds-problem: 05_array_glist/P05_prefix_sum_2d
import sys


def main() -> None:
    tokens = sys.stdin.read().split()
    if len(tokens) < 3:
        return
    it = iter(tokens)
    n = int(next(it))
    m = int(next(it))
    q = int(next(it))
    mat = [[int(next(it)) for _ in range(m)] for _ in range(n)]
    queries = [(int(next(it)), int(next(it)), int(next(it)), int(next(it))) for _ in range(q)]

    # TODO: 构造二维前缀和并在 O(1) 时间内回答每次子矩阵求和询问
    _ = (mat, queries)


if __name__ == "__main__":
    main()
