# @ds-problem: 08_sort/P06_counting_sort_hindex
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    c = [int(v) for v in data[1 : 1 + n]]

    # TODO: 使用计数/桶统计在 O(n) 时间内求出最大 H 指数并输出
    _ = c


if __name__ == "__main__":
    main()
