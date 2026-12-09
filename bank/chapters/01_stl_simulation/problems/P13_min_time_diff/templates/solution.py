# @ds-problem: 01_stl_simulation/P13_min_time_diff
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    times = data[1 : 1 + n]

    # TODO: 解析 HH:MM 并计算 24 小时环形时钟上的最小分钟差
    _ = (n, times)


if __name__ == "__main__":
    main()
