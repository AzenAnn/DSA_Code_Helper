# @ds-problem: 06_tree_binary_tree/P07_symmetric_complete_tree
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    if n == 0:
        print("YES")
        print("YES")
        return
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 1
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 分别判定是否为对称二叉树与完全二叉树
    _ = (deque, val, lc, rc)


if __name__ == "__main__":
    main()
