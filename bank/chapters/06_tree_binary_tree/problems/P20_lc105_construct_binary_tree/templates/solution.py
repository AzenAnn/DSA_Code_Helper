# @ds-problem: 06_tree_binary_tree/P20_lc105_construct_binary_tree
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    preorder = [int(x) for x in data[1 : 1 + n]]
    inorder = [int(x) for x in data[1 + n : 1 + 2 * n]]
    # TODO: 重构二叉树，输出规范层次序列化与后序遍历
    pass


if __name__ == "__main__":
    main()
