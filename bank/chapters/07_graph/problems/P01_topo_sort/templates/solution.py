# @ds-problem: 07_graph/P01_topo_sort
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入有向图，使用 Kahn 算法输出合法拓扑序列，若存在环输出 -1
    pass


if __name__ == "__main__":
    main()
