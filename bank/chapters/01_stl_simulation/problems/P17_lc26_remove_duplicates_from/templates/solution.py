# @ds-problem: 01_stl_simulation/P17_lc26_remove_duplicates_from
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]
    # TODO: 删除有序数组中的重复项，输出唯一元素个数 k 及去重后的序列
    _ = nums


if __name__ == "__main__":
    main()
