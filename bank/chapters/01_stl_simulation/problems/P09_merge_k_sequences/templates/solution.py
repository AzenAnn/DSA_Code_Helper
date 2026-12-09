# @ds-problem: 01_stl_simulation/P09_merge_k_sequences
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1 : 1 + n]]
    b = [int(x) for x in data[1 + n : 1 + 2 * n]]

    # TODO: 使用 heapq 小顶堆进行多路归并，输出最小的 n 个和
    _ = (heapq, a, b)


if __name__ == "__main__":
    main()
