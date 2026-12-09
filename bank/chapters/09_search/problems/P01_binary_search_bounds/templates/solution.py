# @ds-problem: 09_search/P01_binary_search_bounds
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])
    a = [int(v) for v in data[2 : 2 + n]]
    queries = [int(v) for v in data[2 + n : 2 + n + q]]

    # TODO: 对每次询问使用二分查找输出 first_idx last_idx count（不存在输出 -1 -1 0）
    _ = (a, queries)


if __name__ == "__main__":
    main()
