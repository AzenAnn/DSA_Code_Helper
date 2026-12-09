# @ds-problem: 00_basics/P05_graph_dfs_bfs_lit
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    adj = [[] for _ in range(n + 1)]
    idx = 2
    for _ in range(m):
        u = int(data[idx])
        v = int(data[idx + 1])
        idx += 2
        adj[u].append(v)

    # TODO: 对 adj[u] 排序后，分别实现从 1 出发的迭代 DFS 和 BFS
    _ = (deque, adj)
    sys.stdout.write("1\n1\n")


if __name__ == "__main__":
    main()
