# @ds-problem: 06_tree_binary_tree/P06_zigzag_level_order
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    if n == 0:
        print("EMPTY")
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
    # TODO: 完成锯齿形层序遍历并逐层输出
    _ = (deque, val, lc, rc)


if __name__ == "__main__":
    main()
