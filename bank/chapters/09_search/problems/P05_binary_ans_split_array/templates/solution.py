# @ds-problem: 09_search/P05_binary_ans_split_array
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    a = [int(v) for v in data[2 : 2 + n]]

    # TODO: 二分答案求划分为不超过 m 段时最大子段和的最小值并输出
    _ = (a, m)


if __name__ == "__main__":
    main()
