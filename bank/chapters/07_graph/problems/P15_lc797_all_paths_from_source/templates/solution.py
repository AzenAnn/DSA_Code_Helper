# @ds-problem: 07_graph/P15_lc797_all_paths_from_source
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    # TODO: 读入 DAG，DFS 回溯找出所有 0 -> n-1 的路径，按字典序输出
    pass


if __name__ == "__main__":
    main()
