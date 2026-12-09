# @ds-problem: 02_linear_list/P29_lc160_intersection_of_two_li
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    head_a = int(data[1])
    head_b = int(data[2])
    # TODO: 读取结点表并使用双指针找出第一个公共结点（输出 id val 或 -1）
    _ = (n, head_a, head_b)


if __name__ == "__main__":
    main()
