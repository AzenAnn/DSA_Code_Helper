# @ds-problem: 07_graph/P02_mst_kruskal
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入无向图，使用 Kruskal + 并查集求 MST 最小总权值，不连通输出 -1
    pass


if __name__ == "__main__":
    main()
