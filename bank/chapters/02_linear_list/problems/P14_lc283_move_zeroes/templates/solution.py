# @ds-problem: 02_linear_list/P14_lc283_move_zeroes
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 将所有 0 移到末尾并保持非零元素相对顺序，输出最终数组
    _ = nums


if __name__ == "__main__":
    main()
