# @ds-problem: 01_stl_simulation/P45_lc1046_last_stone_weight
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    stones = [int(x) for x in data[1 : 1 + n]]

    # TODO: 使用大根堆（在 heapq 中取负）模拟粉碎过程并输出剩余重量或 0
    _ = stones


if __name__ == "__main__":
    main()
