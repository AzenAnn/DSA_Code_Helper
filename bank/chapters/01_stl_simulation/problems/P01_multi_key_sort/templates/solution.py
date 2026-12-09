# @ds-problem: 01_stl_simulation/P01_multi_key_sort
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    students = []
    idx = 2
    for _ in range(n):
        sid = data[idx]
        name = data[idx + 1]
        cn = int(data[idx + 2])
        math = int(data[idx + 3])
        eng = int(data[idx + 4])
        idx += 5
        students.append((sid, name, cn, cn + math + eng))

    # TODO: 按总分降序、语文降序、学号升序排序，计算名次并输出前 K 名（含并列）
    _ = (k, students)


if __name__ == "__main__":
    main()
