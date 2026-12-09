# @ds-problem: 08_sort/P03_heap_sort_sift
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    R = [0] + [int(x) for x in data[1 : 1 + n]]

    # TODO:
    # 1. 自底向上从 i = n // 2 到 1 执行筛选建初始大根堆，输出第 1 行
    # 2. 执行 n - 1 趟堆排序，输出第 2 行
    _ = R


if __name__ == "__main__":
    main()
