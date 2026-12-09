# @ds-problem: 01_stl_simulation/P65_lc1154_day_of_the_year
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    dates = data[1 : 1 + t]

    # TODO: 逐个计算每个日期是当年的第几天并输出
    _ = dates


if __name__ == "__main__":
    main()
