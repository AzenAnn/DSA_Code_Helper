# @ds-problem: 01_stl_simulation/P28_lc217_contains_duplicate
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 判断 nums 中是否存在重复元素，输出 true 或 false
    _ = nums


if __name__ == "__main__":
    main()
