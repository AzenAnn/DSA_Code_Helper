# @ds-problem: 03_stack_queue/P31_lc78_subsets
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = list(map(int, data[1 : 1 + n]))
    # TODO: 排序后回溯枚举全部 2^n 个子集，空集输出 EMPTY
    _ = a


if __name__ == "__main__":
    main()
