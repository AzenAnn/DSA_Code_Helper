# @ds-problem: 04_string/P06_big_int_mul
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    a, b = data[0], data[1]
    # TODO: 计算高精度非负大整数 A * B，注意乘数为 0 时输出单个 0
    _ = (a, b)


if __name__ == "__main__":
    main()
