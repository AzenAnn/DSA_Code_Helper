# @ds-problem: 03_stack_queue/P10_monotonic_next_greater
import sys


def next_greater_indices(a: list[int]) -> list[int]:
    # a[0..n-1] 为输入序列，返回每个位置右侧第一个严格更大元素的 1-based 下标（不存在为 0）
    # TODO: 使用单调递减栈 O(n) 求解
    return [0] * len(a)


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    ans = next_greater_indices(a)
    sys.stdout.write(" ".join(map(str, ans)) + "\n")


if __name__ == "__main__":
    main()
