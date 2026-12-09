# @ds-problem: 06_tree_binary_tree/P19_luogu_p1827
import sys


def main() -> None:
    lines = sys.stdin.read().split()
    if len(lines) < 2:
        return
    inorder, preorder = lines[0], lines[1]
    # TODO: 根据中序与前序遍历输出后序遍历
    pass


if __name__ == "__main__":
    main()
