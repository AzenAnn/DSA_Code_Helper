# @ds-problem: 01_stl_simulation/P37_lc1636_sort_array_by_increasi
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 统计频率并按“频率升序、同频数值降序”排序输出
    _ = nums


if __name__ == "__main__":
    main()
