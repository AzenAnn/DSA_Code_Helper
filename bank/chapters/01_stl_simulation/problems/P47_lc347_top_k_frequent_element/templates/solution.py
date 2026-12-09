# @ds-problem: 01_stl_simulation/P47_lc347_top_k_frequent_element
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    nums = [int(x) for x in data[2 : 2 + n]]

    # TODO: 统计频次并输出前 k 个高频元素（频次降序，数值升序）
    _ = (k, nums)


if __name__ == "__main__":
    main()
