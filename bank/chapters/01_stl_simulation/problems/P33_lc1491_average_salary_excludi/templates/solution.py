# @ds-problem: 01_stl_simulation/P33_lc1491_average_salary_excludi
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    salary = [int(x) for x in data[1 : 1 + n]]

    # TODO: 去掉最低与最高工资后求平均值并输出（保留 5 位小数）
    _ = salary


if __name__ == "__main__":
    main()
