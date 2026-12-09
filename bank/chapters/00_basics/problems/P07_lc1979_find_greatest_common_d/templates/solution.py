# @ds-problem: 00_basics/P07_lc1979_find_greatest_common_d
import math
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]
    # TODO: 找出数组最小值与最大值，并输出它们的最大公约数
    _ = (nums, math.gcd)


if __name__ == "__main__":
    main()
