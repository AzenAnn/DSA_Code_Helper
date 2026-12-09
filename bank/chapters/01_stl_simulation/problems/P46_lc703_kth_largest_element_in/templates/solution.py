# @ds-problem: 01_stl_simulation/P46_lc703_kth_largest_element_in
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    k = int(data[0])
    n = int(data[1])
    q = int(data[2])
    init_nums = [int(x) for x in data[3 : 3 + n]]
    adds = [int(x) for x in data[3 + n : 3 + n + q]]

    # TODO: 维护大小为 k 的小根堆，处理每次追加并输出当前第 k 大元素
    _ = (k, init_nums, adds)


if __name__ == "__main__":
    main()
