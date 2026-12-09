# @ds-problem: 07_graph/P09_critical_path_chores
from collections import deque
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入任务耗时 t[1..n] 与 m 条依赖边 u -> v，用拓扑排序 + DAG DP 求最短总工期
    pass


if __name__ == "__main__":
    main()
