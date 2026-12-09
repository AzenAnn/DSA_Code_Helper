# @ds-problem: 07_graph/P10_food_chain_dag_dp
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入 DAG，用拓扑排序 + DP 统计所有入度为 0 到出度为 0 的路径总数（mod 80112002）
    pass


if __name__ == "__main__":
    main()
