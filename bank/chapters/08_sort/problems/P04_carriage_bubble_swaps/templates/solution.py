# @ds-problem: 08_sort/P04_carriage_bubble_swaps
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(v) for v in data[1 : 1 + n]]

    # TODO: 统计相邻两两交换将数组排成升序所需的最少交换次数并输出
    _ = a


if __name__ == "__main__":
    main()
