# @ds-problem: 09_search/P04_binary_ans_cut_trees
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    h = [int(v) for v in data[2 : 2 + n]]

    # TODO: 二分答案求最大整数锯片高度 H 并输出
    _ = (h, m)


if __name__ == "__main__":
    main()
