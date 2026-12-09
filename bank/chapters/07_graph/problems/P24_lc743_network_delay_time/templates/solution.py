# @ds-problem: 07_graph/P24_lc743_network_delay_time
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 从源点 k 运行 Dijkstra 求到所有点的最短路，取最大值，存在不可达点则输出 -1
    pass


if __name__ == "__main__":
    main()
