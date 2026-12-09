# @ds-problem: 06_tree_binary_tree/P45_lc450_delete_node_in_a_bst
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    key = int(data[1])
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 2
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 删除 key 并输出结果
    _ = (key, val, lc, rc)


if __name__ == "__main__":
    main()
