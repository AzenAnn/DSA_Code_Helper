# @ds-problem: 00_basics/P06_luogu_p1029
import math
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    x0, y0 = int(data[0]), int(data[1])
    # TODO: 统计满足 gcd(P, Q) == x0 且 lcm(P, Q) == y0 的有序正整数对个数
    _ = (x0, y0, math.gcd)


if __name__ == "__main__":
    main()
