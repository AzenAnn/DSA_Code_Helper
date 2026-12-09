# @ds-problem: 01_stl_simulation/P21_luogu_p1914
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n = int(data[0])
    s = data[1]
    # TODO: 将 s 中每个小写字母在字母表内循环后移 n 位并输出
    _ = (n, s)


if __name__ == "__main__":
    main()
