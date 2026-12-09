# @ds-problem: 02_linear_list/P32_lc86_partition_list
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    x = int(data[1])
    vals = [int(v) for v in data[2:2 + n]]
    # TODO: 按阈值 x 稳定分隔链表并输出（空表输出 EMPTY）
    _ = (x, vals)


if __name__ == "__main__":
    main()
