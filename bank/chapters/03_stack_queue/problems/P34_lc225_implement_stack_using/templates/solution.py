# @ds-problem: 03_stack_queue/P34_lc225_implement_stack_using
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    # TODO: 使用队列（deque，仅允许 append / popleft）实现 LIFO 栈并处理 q 条操作
    _ = (q, deque)


if __name__ == "__main__":
    main()
