# @ds-problem: 06_tree_binary_tree/P10_validate_bst_kth
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 2
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 验证是否为严格 BST，若是则输出 YES 和第 k 小元素，否则输出 NO
    _ = (k, val, lc, rc)


if __name__ == "__main__":
    main()
