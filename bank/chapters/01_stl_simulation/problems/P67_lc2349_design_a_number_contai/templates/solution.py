# @ds-problem: 01_stl_simulation/P67_lc2349_design_a_number_contai
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    idx = 1
    # TODO: 维护下标到数字的映射及各数字的最小下标（可用惰性删除小根堆）
    _ = (heapq, q, idx)


if __name__ == "__main__":
    main()
