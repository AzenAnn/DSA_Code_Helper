# @ds-problem: 06_tree_binary_tree/P39_lc1110_delete_nodes_and_retur
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    # TODO: 删点成林并按根权值升序输出每棵树的先序遍历
    _ = (n, k)


if __name__ == "__main__":
    main()
