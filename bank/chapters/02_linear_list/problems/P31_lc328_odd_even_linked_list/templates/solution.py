# @ds-problem: 02_linear_list/P31_lc328_odd_even_linked_list
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    vals = [int(x) for x in data[1:1 + n]]
    # TODO: 按位置奇偶拆分拼接并输出（空表输出 EMPTY）
    _ = vals


if __name__ == "__main__":
    main()
