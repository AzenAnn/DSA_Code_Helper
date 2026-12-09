# @ds-problem: 01_stl_simulation/P29_luogu_p2249
import bisect
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]
    queries = [int(x) for x in data[2 + n : 2 + n + m]]

    # TODO: 使用 bisect.bisect_left 查找每次询问第一次出现的 1-based 位置
    _ = (bisect, a, queries)


if __name__ == "__main__":
    main()
