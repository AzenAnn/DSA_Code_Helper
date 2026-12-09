# @ds-problem: 01_stl_simulation/P44_luogu_p1090
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    heap = [int(x) for x in data[1 : 1 + n]]
    heapq.heapify(heap)

    # TODO: 每次取出最轻的两堆合并并放回堆中，累加体力消耗并输出
    _ = heap


if __name__ == "__main__":
    main()
