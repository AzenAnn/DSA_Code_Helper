# @ds-problem: 02_linear_list/P16_lc80_remove_duplicates_from
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 去重使每个元素最多出现 2 次，输出新长度 k 和保留后的数组
    _ = nums


if __name__ == "__main__":
    main()
