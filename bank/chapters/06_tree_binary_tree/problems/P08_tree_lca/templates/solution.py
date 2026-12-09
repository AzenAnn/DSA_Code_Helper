# @ds-problem: 06_tree_binary_tree/P08_tree_lca
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])
    root = int(data[2])
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 3
    for i in range(1, n + 1):
        lc[i] = int(data[idx])
        rc[i] = int(data[idx + 1])
        idx += 2
    queries = []
    for _ in range(q):
        queries.append((int(data[idx]), int(data[idx + 1])))
        idx += 2
    # TODO: 预处理倍增祖先表，并回答 q 组 LCA 询问
    _ = (deque, root, lc, rc, queries)


if __name__ == "__main__":
    main()
