# @ds-problem: 01_stl_simulation/P64_luogu_p1425
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 4:
        return
    a, b, c, d = map(int, data[:4])

    # TODO: 计算经过的小时数与分钟数并输出
    _ = (a, b, c, d)


if __name__ == "__main__":
    main()
