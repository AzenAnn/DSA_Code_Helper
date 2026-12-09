# @ds-problem: 03_stack_queue/P30_lc46_permutations
import sys
from typing import List


def permute(nums: List[int]) -> List[List[int]]:
    # TODO: 返回 nums 按字典序从小到大排列的所有全排列
    return []


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = list(map(int, data[1 : 1 + n]))
    res = permute(nums)
    sys.stdout.write("\n".join(" ".join(map(str, row)) for row in res) + "\n")


if __name__ == "__main__":
    main()
