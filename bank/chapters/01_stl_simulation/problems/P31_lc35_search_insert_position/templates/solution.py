# @ds-problem: 01_stl_simulation/P31_lc35_search_insert_position
import bisect
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    nums = [int(x) for x in data[2 : 2 + n]]

    # TODO: 使用 bisect_left 或二分查找求目标值索引或插入位置
    _ = (bisect, target, nums)


if __name__ == "__main__":
    main()
