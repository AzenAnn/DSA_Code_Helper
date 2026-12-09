# @ds-problem: 01_stl_simulation/P35_luogu_p1923
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 求出第 k 小的数（最小为第 0 小）并输出
    _ = (k, a)


if __name__ == "__main__":
    main()
