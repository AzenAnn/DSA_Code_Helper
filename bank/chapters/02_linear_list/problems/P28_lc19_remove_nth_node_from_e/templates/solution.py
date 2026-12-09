# @ds-problem: 02_linear_list/P28_lc19_remove_nth_node_from_e
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    vals = [int(x) for x in data[2:2 + n]]
    # TODO: 删除倒数第 k 个结点并输出结果（空表输出 EMPTY）
    _ = (k, vals)


if __name__ == "__main__":
    main()
