# @ds-problem: 08_sort/P10_luogu_p1908
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(v) for v in data[1 : 1 + n]]

    # TODO: 统计逆序对总数并输出
    _ = a


if __name__ == "__main__":
    main()
