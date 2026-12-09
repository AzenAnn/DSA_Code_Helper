# @ds-problem: 06_tree_binary_tree/P16_luogu_b3642
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 1
    for i in range(1, n + 1):
        lc[i] = int(data[idx])
        rc[i] = int(data[idx + 1])
        idx += 2
    # TODO: 依次输出前序遍历、中序遍历和后序遍历序列
    pass


if __name__ == "__main__":
    main()
