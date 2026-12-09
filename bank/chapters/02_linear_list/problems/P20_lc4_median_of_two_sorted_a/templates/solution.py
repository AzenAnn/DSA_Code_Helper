# @ds-problem: 02_linear_list/P20_lc4_median_of_two_sorted_a
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    m, n = int(data[0]), int(data[1])
    a = [int(x) for x in data[2 : 2 + m]]
    b = [int(x) for x in data[2 + m : 2 + m + n]]

    # TODO: 求两个正序数组的中位数，保留 5 位小数输出（例如 f"{ans:.5f}"）
    _ = (a, b)


if __name__ == "__main__":
    main()
