# @ds-problem: 01_stl_simulation/P56_lc480_sliding_window_median
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 维护每个长度为 k 的滑动窗口中位数并保留 1 位小数输出
    _ = (k, a)


if __name__ == "__main__":
    main()
