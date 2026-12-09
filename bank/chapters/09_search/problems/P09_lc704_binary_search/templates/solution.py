# @ds-problem: 09_search/P09_lc704_binary_search
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    nums = [int(v) for v in data[2 : 2 + n]]

    # TODO: 使用折半查找搜索 target，输出 0-based 下标（不存在输出 -1）
    _ = (nums, target)


if __name__ == "__main__":
    main()
