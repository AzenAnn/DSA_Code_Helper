# @ds-problem: 01_stl_simulation/P16_lc27_remove_element
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n = int(data[0])
    val = int(data[1])
    nums = [int(x) for x in data[2 : 2 + n]]
    # TODO: 移除所有等于 val 的元素，输出剩余元素个数 k 及剩余元素
    _ = (val, nums)


if __name__ == "__main__":
    main()
