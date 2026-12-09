# @ds-problem: 01_stl_simulation/P53_luogu_p1801
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    n = int(data[1])
    a = [int(x) for x in data[2 : 2 + m]]
    u = [int(x) for x in data[2 + m : 2 + m + n]]

    # TODO: 模拟 ADD 与 GET 操作并输出每次 GET 的第 j 小元素
    _ = (a, u)


if __name__ == "__main__":
    main()
