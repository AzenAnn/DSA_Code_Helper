# @ds-problem: 06_tree_binary_tree/P09_tree_diameter
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 1
    for i in range(1, n + 1):
        lc[i] = int(data[idx])
        rc[i] = int(data[idx + 1])
        idx += 2
    # TODO: 计算并输出二叉树的直径（最长路径边数）
    _ = (deque, lc, rc)


if __name__ == "__main__":
    main()
