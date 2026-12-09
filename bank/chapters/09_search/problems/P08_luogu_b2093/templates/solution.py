# @ds-problem: 09_search/P08_luogu_b2093
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(v) for v in data[1 : 1 + n]]
    x = int(data[1 + n])

    # TODO: 输出 x 第一次出现的 0-based 下标，不存在输出 -1
    _ = (a, x)


if __name__ == "__main__":
    main()
