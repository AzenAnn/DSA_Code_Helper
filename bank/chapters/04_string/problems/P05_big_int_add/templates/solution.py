# @ds-problem: 04_string/P05_big_int_add
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    a, b = data[0], data[1]
    # TODO: 计算高精度非负整数 A + B，并去除多余前导 0
    _ = (a, b)


if __name__ == "__main__":
    main()
