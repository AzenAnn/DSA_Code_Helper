# @ds-problem: 02_linear_list/P39_luogu_p1067
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    coeffs = [int(x) for x in data[1 : n + 2]]  # a_n .. a_0
    # TODO: 按格式要求输出多项式
    _ = (n, coeffs)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
