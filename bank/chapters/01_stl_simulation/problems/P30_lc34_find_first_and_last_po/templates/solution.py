# @ds-problem: 01_stl_simulation/P30_lc34_find_first_and_last_po
import bisect
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    nums = [int(x) for x in data[2 : 2 + n]]

    # TODO: 使用 bisect_left 和 bisect_right 查找 target 的首尾 0-based 下标
    _ = (bisect, target, nums)


if __name__ == "__main__":
    main()
