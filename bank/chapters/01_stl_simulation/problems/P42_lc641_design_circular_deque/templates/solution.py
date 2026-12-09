# @ds-problem: 01_stl_simulation/P42_lc641_design_circular_deque
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    k = int(data[0])
    q = int(data[1])

    # TODO: 实现容量为 k 的循环双端队列并处理 q 条操作指令
    _ = (k, q)


if __name__ == "__main__":
    main()
