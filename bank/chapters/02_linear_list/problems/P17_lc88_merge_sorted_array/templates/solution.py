# @ds-problem: 02_linear_list/P17_lc88_merge_sorted_array
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    m, n = int(data[0]), int(data[1])
    nums1 = [int(x) for x in data[2 : 2 + m]] + [0] * n
    nums2 = [int(x) for x in data[2 + m : 2 + m + n]]

    # TODO: 使用逆向双指针原地合并 nums2 到 nums1，并输出结果
    _ = (nums1, nums2)


if __name__ == "__main__":
    main()
