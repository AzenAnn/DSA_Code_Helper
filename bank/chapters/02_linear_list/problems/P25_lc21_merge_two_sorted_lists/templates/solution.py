# @ds-problem: 02_linear_list/P25_lc21_merge_two_sorted_lists
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    m = int(data[1 + n])
    b = [int(x) for x in data[2 + n:2 + n + m]]
    # TODO: 合并两个有序链表并输出结果（双空输出 EMPTY）
    _ = (a, b)


if __name__ == "__main__":
    main()
