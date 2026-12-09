# @ds-problem: 01_stl_simulation/P71_luogu_p1996
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, m = int(data[0]), int(data[1])

    # TODO: 模拟约瑟夫环出圈过程，并按出圈顺序输出编号
    _ = (n, m)


if __name__ == "__main__":
    main()
