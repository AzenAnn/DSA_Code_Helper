# @ds-problem: 06_tree_binary_tree/P49_lc110_balanced_binary_tree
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
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 判断高度平衡并输出 YES 或 NO
    _ = (lc, rc)


if __name__ == "__main__":
    main()
