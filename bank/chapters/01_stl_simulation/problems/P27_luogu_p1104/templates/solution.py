# @ds-problem: 01_stl_simulation/P27_luogu_p1104
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    people = []
    pos = 1
    for i in range(n):
        name = data[pos]
        y, m, d = int(data[pos + 1]), int(data[pos + 2]), int(data[pos + 3])
        pos += 4
        people.append((y, m, d, i, name))

    # TODO: 按 (y, m, d) 升序、输入序号 i 降序排序并输出姓名
    _ = people


if __name__ == "__main__":
    main()
