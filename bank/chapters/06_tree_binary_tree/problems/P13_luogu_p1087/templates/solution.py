# @ds-problem: 06_tree_binary_tree/P13_luogu_p1087
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n = int(data[0])
    s = data[1]
    _ = (n, s)
    # TODO: 构造 FBI 树并输出其后序遍历序列
    pass


if __name__ == "__main__":
    main()
