# @ds-problem: 06_tree_binary_tree/P40_lc285_inorder_successor_in_b
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    p = int(data[1])
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 2
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 查找中序后继并输出，不存在则输出 NONE
    _ = (p, val, lc, rc)


if __name__ == "__main__":
    main()
