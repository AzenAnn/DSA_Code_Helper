# @ds-problem: 03_stack_queue/P11_largest_rect_hist
import sys


def largest_rectangle_area(heights: list[int]) -> int:
    # TODO: 使用单调递增栈 O(n) 求柱状图中最大矩形面积
    _ = heights
    return 0


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    heights = list(map(int, data[1:1 + n]))
    sys.stdout.write(f"{largest_rectangle_area(heights)}\n")


if __name__ == "__main__":
    main()
