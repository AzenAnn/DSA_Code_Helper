# @ds-problem: 03_stack_queue/P33_lc232_implement_queue_using
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    # TODO: 使用两个栈（list）实现 FIFO 队列并处理 q 条操作
    _ = q


if __name__ == "__main__":
    main()
