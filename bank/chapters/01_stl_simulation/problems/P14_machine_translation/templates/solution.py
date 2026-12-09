# @ds-problem: 01_stl_simulation/P14_machine_translation
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    n = int(data[1])
    words = [int(x) for x in data[2 : 2 + n]]

    # TODO: 使用 deque + set 模拟 FIFO 内存缓存并输出查词典次数
    _ = (deque, m, words)


if __name__ == "__main__":
    main()
