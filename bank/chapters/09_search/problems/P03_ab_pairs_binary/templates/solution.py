# @ds-problem: 09_search/P03_ab_pairs_binary
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    c = int(data[1])
    a = [int(v) for v in data[2 : 2 + n]]

    # TODO: 统计满足 a[i] - a[j] == c 的数对个数并输出
    _ = (a, c)


if __name__ == "__main__":
    main()
