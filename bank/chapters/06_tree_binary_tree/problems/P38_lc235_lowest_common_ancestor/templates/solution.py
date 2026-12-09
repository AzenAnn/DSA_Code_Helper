# @ds-problem: 06_tree_binary_tree/P38_lc235_lowest_common_ancestor
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    # TODO: 读入 BST 与 m 组查询并输出每组的 LCA 权值
    _ = (n, m)


if __name__ == "__main__":
    main()
