# @ds-problem: 06_tree_binary_tree/P05_build_tree_in_post
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    if n == 0:
        print("EMPTY")
        return
    inorder = [int(x) for x in data[1 : 1 + n]]
    postorder = [int(x) for x in data[1 + n : 1 + 2 * n]]
    # TODO: 利用字典定位根结点，求出并输出先序遍历序列
    _ = (inorder, postorder)


if __name__ == "__main__":
    main()
