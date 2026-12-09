# @ds-problem: 06_tree_binary_tree/P42_lc606_construct_string_from
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    val = [0] * (n + 1)
    lc = [0] * (n + 1)
    rc = [0] * (n + 1)
    idx = 1
    for i in range(1, n + 1):
        val[i] = int(data[idx])
        lc[i] = int(data[idx + 1])
        rc[i] = int(data[idx + 2])
        idx += 3
    # TODO: 按规则构造字符串并输出
    _ = (val, lc, rc)


if __name__ == "__main__":
    main()
