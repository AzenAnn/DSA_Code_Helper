# @ds-problem: 01_stl_simulation/P32_luogu_p5726
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(x) for x in data[1 : 1 + n]]

    # TODO: 去掉一个最高分和一个最低分，计算平均分并保留 2 位小数输出
    _ = a


if __name__ == "__main__":
    main()
