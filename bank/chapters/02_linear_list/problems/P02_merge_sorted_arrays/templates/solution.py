# @ds-problem: 02_linear_list/P02_merge_sorted_arrays
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1:1 + n]]
    m = int(data[1 + n])
    b = [int(x) for x in data[2 + n:2 + n + m]]

    # TODO: 使用双指针 O(n + m) 合并 a 和 b；均为空表时输出 EMPTY
    _ = (a, b)


if __name__ == "__main__":
    main()
