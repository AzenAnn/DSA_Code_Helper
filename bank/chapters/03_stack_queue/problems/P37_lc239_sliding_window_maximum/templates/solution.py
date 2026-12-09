# @ds-problem: 03_stack_queue/P37_lc239_sliding_window_maximum
from collections import deque
import sys


def main() -> None:
    data = list(map(int, sys.stdin.read().split()))
    if len(data) < 2:
        return
    n, k = data[0], data[1]
    a = data[2 : 2 + n]
    # TODO: 使用单调递减双端队列输出每个大小为 k 的滑动窗口最大值
    _ = (k, a, deque)


if __name__ == "__main__":
    main()
