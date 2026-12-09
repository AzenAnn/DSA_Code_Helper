# @ds-problem: 08_sort/P09_lcci_10_01_sorted_merge_lcci
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    n = int(data[1])
    A = [int(v) for v in data[2 : 2 + m]] + [0] * n
    B = [int(v) for v in data[2 + m : 2 + m + n]]

    # TODO: 使用逆向双指针将 B 合并进 A，并输出合并后的 m + n 个整数
    _ = (A, B)


if __name__ == "__main__":
    main()
