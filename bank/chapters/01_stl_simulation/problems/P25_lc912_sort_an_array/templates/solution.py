# @ds-problem: 01_stl_simulation/P25_lc912_sort_an_array
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 将 nums 升序排序并输出
    _ = nums


if __name__ == "__main__":
    main()
