# @ds-problem: 09_search/P06_rotated_sorted_search
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])
    a = [int(v) for v in data[2 : 2 + n]]
    queries = [int(v) for v in data[2 + n : 2 + n + q]]

    # TODO: 第 1 行输出 "min_val min_idx"，随后 q 行输出每次询问的 0-based 下标或 -1
    _ = (a, queries)


if __name__ == "__main__":
    main()
