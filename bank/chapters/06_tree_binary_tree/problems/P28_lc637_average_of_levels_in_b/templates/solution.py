# @ds-problem: 06_tree_binary_tree/P28_lc637_average_of_levels_in_b
import sys
from collections import deque


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    # TODO: 读取二叉树并按层 BFS 输出每层平均值（保留 5 位小数）
    _ = n


if __name__ == "__main__":
    main()
