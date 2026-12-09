# @ds-problem: 02_linear_list/P06_array_intersection
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    a = [int(x) for x in data[2:2 + n]]
    b = [int(x) for x in data[2 + n:2 + n + m]]

    # TODO: 求数组 a 和 b 的去重升序交集；无交集时输出 EMPTY
    _ = (a, b)


if __name__ == "__main__":
    main()
