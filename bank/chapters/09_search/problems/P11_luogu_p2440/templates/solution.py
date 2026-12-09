# @ds-problem: 09_search/P11_luogu_p2440
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    L = [int(v) for v in data[2 : 2 + n]]

    # TODO: 二分答案求最大可切长度 l（无法切出 k 段输出 0）
    _ = (k, L)


if __name__ == "__main__":
    main()
