# @ds-problem: 08_sort/P07_odd_before_even
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    a = [int(v) for v in data[1 : 1 + n]]

    # TODO: 稳定地将所有奇数移到偶数前（保持奇数间、偶数间相对顺序）并输出
    _ = a


if __name__ == "__main__":
    main()
