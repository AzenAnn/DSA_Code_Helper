# @ds-problem: 09_search/P10_luogu_p2678
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    L = int(data[0])
    N = int(data[1])
    M = int(data[2])
    d = [int(v) for v in data[3 : 3 + N]]

    # TODO: 二分答案 + 贪心检查，求最短跳跃距离的最大值并输出
    _ = (L, M, d)


if __name__ == "__main__":
    main()
