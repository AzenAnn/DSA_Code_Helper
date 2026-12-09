# @ds-problem: 01_stl_simulation/P36_lc215_kth_largest_element_in
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    nums = [int(x) for x in data[2 : 2 + n]]

    # TODO: 求出数组中的第 k 个最大元素并输出
    _ = (k, nums)


if __name__ == "__main__":
    main()
