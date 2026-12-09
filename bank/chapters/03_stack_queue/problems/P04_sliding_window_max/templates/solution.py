# @ds-problem: 03_stack_queue/P04_sliding_window_max
from collections import deque
import sys


def sliding_max(a: list[int], k: int) -> list[int]:
    # TODO: 使用 deque 维护单调队列，返回每个窗口的最大值
    _ = (a, k, deque)
    return []


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n, k = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    ans = sliding_max(a, k)
    sys.stdout.write(" ".join(map(str, ans)) + "\n")


if __name__ == "__main__":
    main()
