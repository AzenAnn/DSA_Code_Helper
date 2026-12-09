# @ds-problem: 01_stl_simulation/P55_luogu_p1886
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 分别求每个长度为 k 的滑动窗口的最小值与最大值并分两行输出
    _ = (k, a)


if __name__ == "__main__":
    main()
