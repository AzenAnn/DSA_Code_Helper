# @ds-problem: 01_stl_simulation/P54_lc1438_longest_continuous_sub
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    limit = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 滑动窗口求极差 <= limit 的最长连续子数组长度
    _ = (limit, a)


if __name__ == "__main__":
    main()
