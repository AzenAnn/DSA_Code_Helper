# @ds-problem: 08_sort/P12_lc164_maximum_gap
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(v) for v in data[1 : 1 + n]]

    # TODO: 求排序后相邻元素的最大间距并输出
    _ = nums


if __name__ == "__main__":
    main()
