# @ds-problem: 07_graph/P06_mst_prim_dense
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入 n x n 对称邻接矩阵（-1 表示无边），使用 Prim 算法求 MST 总权值，不连通输出 -1
    pass


if __name__ == "__main__":
    main()
