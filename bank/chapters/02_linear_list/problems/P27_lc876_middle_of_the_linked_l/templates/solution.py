# @ds-problem: 02_linear_list/P27_lc876_middle_of_the_linked_l
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    vals = [int(x) for x in data[1:1 + n]]
    # TODO: 定位中间结点并输出从中间结点到表尾的所有元素
    _ = vals


if __name__ == "__main__":
    main()
