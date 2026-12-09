# @ds-problem: 02_linear_list/P19_lc41_first_missing_positive
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1 : 1 + n]]

    # TODO: 找出未出现的最小正整数并输出
    _ = nums


if __name__ == "__main__":
    main()
