# @ds-problem: 01_stl_simulation/P26_luogu_p1093
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    students = []
    idx = 1
    for i in range(1, n + 1):
        cn = int(data[idx])
        ma = int(data[idx + 1])
        en = int(data[idx + 2])
        idx += 3
        students.append((i, cn, cn + ma + en))

    # TODO: 多关键字排序并输出前 5 名的学号与总分
    _ = students


if __name__ == "__main__":
    main()
