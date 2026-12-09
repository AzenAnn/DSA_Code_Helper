# @ds-problem: 01_stl_simulation/P52_luogu_p2234
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1 : 1 + n]]

    # TODO: 维护有序集合查找前驱与后继，计算最小波动值总和
    _ = a


if __name__ == "__main__":
    main()
