# @ds-problem: 02_linear_list/P13_lc922_sort_array_by_parity_i
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 重新排列数组使偶数位于偶数下标、奇数位于奇数下标，并输出
    _ = nums


if __name__ == "__main__":
    main()
