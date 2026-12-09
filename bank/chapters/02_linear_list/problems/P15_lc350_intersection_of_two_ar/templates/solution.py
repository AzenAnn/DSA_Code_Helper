# @ds-problem: 02_linear_list/P15_lc350_intersection_of_two_ar
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, m = int(data[0]), int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]
    b = [int(x) for x in data[2 + n : 2 + n + m]]

    # TODO: 求 a 与 b 的多重集交集并升序输出；若交集为空输出 EMPTY
    _ = (a, b)


if __name__ == "__main__":
    main()
