# @ds-problem: 01_stl_simulation/P70_lc1700_number_of_students_una
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    students = [int(x) for x in data[1 : 1 + n]]
    sandwiches = [int(x) for x in data[1 + n : 1 + 2 * n]]

    # TODO: 计算无法吃午餐的学生数量并输出
    _ = (students, sandwiches)


if __name__ == "__main__":
    main()
