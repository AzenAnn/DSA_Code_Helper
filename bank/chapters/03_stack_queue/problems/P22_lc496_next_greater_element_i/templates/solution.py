# @ds-problem: 03_stack_queue/P22_lc496_next_greater_element_i
import sys
from typing import List


def next_greater_element(nums1: List[int], nums2: List[int]) -> List[int]:
    # TODO: 使用单调栈 + 字典在 O(m + n) 时间内求解
    return [-1] * len(nums1)


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    n = int(data[1])
    nums1 = list(map(int, data[2 : 2 + m]))
    nums2 = list(map(int, data[2 + m : 2 + m + n]))
    ans = next_greater_element(nums1, nums2)
    print(" ".join(map(str, ans)))


if __name__ == "__main__":
    main()
