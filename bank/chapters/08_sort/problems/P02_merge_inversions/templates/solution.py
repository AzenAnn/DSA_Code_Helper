# @ds-problem: 08_sort/P02_merge_inversions
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1 : 1 + n]]

    # TODO: 实现二路归并排序并统计逆序对总数
    # 第 1 行输出逆序对总数，第 2 行输出升序序列
    _ = a


if __name__ == "__main__":
    main()
