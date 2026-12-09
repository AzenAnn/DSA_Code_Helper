# @ds-problem: 02_linear_list/P18_lc229_majority_element_ii
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 找出所有出现次数严格大于 n//3 的元素并升序输出；若不存在输出 NONE
    _ = nums


if __name__ == "__main__":
    main()
