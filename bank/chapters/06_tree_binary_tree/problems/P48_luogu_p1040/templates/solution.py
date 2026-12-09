# @ds-problem: 06_tree_binary_tree/P48_luogu_p1040
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    d = [0] + [int(data[i + 1]) for i in range(n)]
    # TODO: 区间 DP 求最高加分及先序遍历
    _ = d


if __name__ == "__main__":
    main()
