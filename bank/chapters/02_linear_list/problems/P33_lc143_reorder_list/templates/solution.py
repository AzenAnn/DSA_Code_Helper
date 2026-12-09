# @ds-problem: 02_linear_list/P33_lc143_reorder_list
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    vals = [int(x) for x in data[1:1 + n]]
    # TODO: 按 L0, Ln-1, L1, Ln-2, ... 重排链表并输出（空表输出 EMPTY）
    _ = vals


if __name__ == "__main__":
    main()
