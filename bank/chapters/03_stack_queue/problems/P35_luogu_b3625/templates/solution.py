# @ds-problem: 03_stack_queue/P35_luogu_b3625
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, m = int(data[0]), int(data[1])
    grid = data[2 : 2 + n]
    # TODO: 使用 BFS 或 DFS 判断能否从 (0, 0) 到达 (n-1, m-1)，输出 Yes 或 No
    _ = (m, grid, deque)


if __name__ == "__main__":
    main()
