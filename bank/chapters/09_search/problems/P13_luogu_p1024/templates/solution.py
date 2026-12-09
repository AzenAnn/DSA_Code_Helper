# @ds-problem: 09_search/P13_luogu_p1024
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 4:
        return
    a, b, c, d = map(float, data[:4])

    # TODO: 枚举长度为 1 的区间并结合实数二分求 3 个实根，升序保留 2 位小数输出
    _ = (a, b, c, d)


if __name__ == "__main__":
    main()
