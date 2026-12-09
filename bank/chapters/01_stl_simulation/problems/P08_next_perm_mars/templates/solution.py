# @ds-problem: 01_stl_simulation/P08_next_perm_mars
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    a = [int(x) for x in data[2 : 2 + n]]

    # TODO: 实现 next_permutation 并推进 m 次，输出最终排列
    _ = (m, a)


if __name__ == "__main__":
    main()
