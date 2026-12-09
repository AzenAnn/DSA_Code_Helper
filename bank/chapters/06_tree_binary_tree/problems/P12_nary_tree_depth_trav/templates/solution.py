# @ds-problem: 06_tree_binary_tree/P12_nary_tree_depth_trav
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    first_child = [0] * (n + 1)
    next_sibling = [0] * (n + 1)
    idx = 1
    for i in range(1, n + 1):
        c = int(data[idx])
        idx += 1
        prev = 0
        for j in range(c):
            child = int(data[idx])
            idx += 1
            if j == 0:
                first_child[i] = child
            else:
                next_sibling[prev] = child
            prev = child
    # TODO: 基于孩子兄弟表示法输出先根遍历、后根遍历、树高和叶子结点个数
    _ = (first_child, next_sibling)


if __name__ == "__main__":
    main()
