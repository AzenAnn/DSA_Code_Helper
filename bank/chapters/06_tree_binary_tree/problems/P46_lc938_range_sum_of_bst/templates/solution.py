# @ds-problem: 06_tree_binary_tree/P46_lc938_range_sum_of_bst
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    low = int(data[1])
    high = int(data[2])
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 3
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 利用 BST 剪枝求区间 [low, high] 内的结点权值之和
    _ = (low, high, val, lc, rc)


if __name__ == "__main__":
    main()
