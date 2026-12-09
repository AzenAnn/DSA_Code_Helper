# @ds-problem: 01_stl_simulation/P41_luogu_b3616
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q: deque[int] = deque()

    # TODO: 读入并处理 n 次队列操作（1 x / 2 / 3 / 4）
    _ = (n, q)


if __name__ == "__main__":
    main()
