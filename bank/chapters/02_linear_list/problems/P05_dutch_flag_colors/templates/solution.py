# @ds-problem: 02_linear_list/P05_dutch_flag_colors
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]

    # TODO: 使用三指针 (low, mid, high) 原地一趟完成 0/1/2 划分并输出
    _ = a


if __name__ == "__main__":
    main()
