# @ds-problem: 05_array_glist/P01_sparse_fast_transpose
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    rows, cols, t = next(it), next(it), next(it)
    triples = [(next(it), next(it), next(it)) for _ in range(t)]

    # TODO: 使用 num 和 cpot 实现 O(cols + t) 的三元组快速转置
    _ = triples
    print(f"{cols} {rows} {t}")


if __name__ == "__main__":
    main()
