# @ds-problem: 00_basics/P01_gcd_algorithms
import sys


def calc_gcd(a: int, b: int) -> int:
    # TODO: 实现欧几里得算法求最大公约数
    return 1


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    out = []
    idx = 1
    for _ in range(t):
        a = int(data[idx])
        b = int(data[idx + 1])
        idx += 2
        g = calc_gcd(a, b)
        l = a // g * b
        out.append(f"{g} {l}")
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
