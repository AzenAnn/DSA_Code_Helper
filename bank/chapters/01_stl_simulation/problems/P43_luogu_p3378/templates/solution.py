# @ds-problem: 01_stl_simulation/P43_luogu_p3378
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    heap: list[int] = []

    # TODO: 读入并处理 n 次小根堆操作（1 x / 2 / 3）
    _ = (n, heap)


if __name__ == "__main__":
    main()
