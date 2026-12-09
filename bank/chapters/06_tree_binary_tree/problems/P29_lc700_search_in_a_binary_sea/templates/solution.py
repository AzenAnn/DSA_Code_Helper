# @ds-problem: 06_tree_binary_tree/P29_lc700_search_in_a_binary_sea
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    # TODO: 在 BST 中查找 target 并输出对应子树先序遍历或 NONE
    _ = (n, target)


if __name__ == "__main__":
    main()
