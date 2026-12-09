# @ds-problem: 03_stack_queue/P03_maze_shortest_bfs
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    it = iter(map(int, data))
    r = next(it)
    c = next(it)
    sx, sy, ex, ey = next(it), next(it), next(it), next(it)
    grid = [[next(it) for _ in range(c)] for _ in range(r)]

    # TODO: 使用 deque 进行 BFS 求最少步数
    _ = (sx, sy, ex, ey, grid, deque)
    print(-1)


if __name__ == "__main__":
    main()
