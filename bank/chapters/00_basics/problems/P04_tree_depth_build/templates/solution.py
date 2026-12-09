# @ds-problem: 00_basics/P04_tree_depth_build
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

    # TODO: 使用迭代 BFS（deque）避免长链退化导致 RecursionError
    _ = (deque, lc, rc)
    sys.stdout.write("0 0\n")


if __name__ == "__main__":
    main()
