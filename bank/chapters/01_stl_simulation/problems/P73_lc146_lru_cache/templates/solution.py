# @ds-problem: 01_stl_simulation/P73_lc146_lru_cache
from collections import OrderedDict
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    cap = int(data[0])
    q = int(data[1])

    # TODO: 实现 O(1) 的 LRU 缓存并输出所有 get 操作结果
    _ = (cap, q, OrderedDict)


if __name__ == "__main__":
    main()
