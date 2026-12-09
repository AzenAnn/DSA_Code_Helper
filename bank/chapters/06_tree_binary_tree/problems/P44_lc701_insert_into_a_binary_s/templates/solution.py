# @ds-problem: 06_tree_binary_tree/P44_lc701_insert_into_a_binary_s
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    x = int(data[1])
    val = [0] * (n + 2)
    lc = [0] * (n + 2)
    rc = [0] * (n + 2)
    idx = 2
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 插入 x 并输出先序遍历与中序遍历
    _ = (x, val, lc, rc)


if __name__ == "__main__":
    main()
