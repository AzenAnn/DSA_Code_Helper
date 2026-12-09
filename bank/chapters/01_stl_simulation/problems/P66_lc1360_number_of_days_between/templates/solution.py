# @ds-problem: 01_stl_simulation/P66_lc1360_number_of_days_between
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    idx = 1
    for _ in range(t):
        d1 = data[idx]
        d2 = data[idx + 1]
        idx += 2
        # TODO: 计算 d1 与 d2 间隔的天数并输出
        _ = (d1, d2)


if __name__ == "__main__":
    main()
