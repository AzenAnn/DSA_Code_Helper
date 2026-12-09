# @ds-problem: 01_stl_simulation/P38_luogu_p5740
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    students = []
    idx = 1
    for i in range(n):
        name = data[idx]
        cn = int(data[idx + 1])
        ma = int(data[idx + 2])
        en = int(data[idx + 3])
        idx += 4
        students.append((name, cn, ma, en, i))

    # TODO: 找出总分最高且输入顺序最靠前的学生并输出
    _ = students


if __name__ == "__main__":
    main()
