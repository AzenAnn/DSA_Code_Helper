# @ds-problem: 01_stl_simulation/P10_wood_warehouse_set
import bisect
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    m = int(data[0])
    ops = []
    idx = 1
    for _ in range(m):
        ops.append((int(data[idx]), int(data[idx + 1])))
        idx += 2

    # TODO: 维护有序集合，处理进货与查找最接近长度出货操作
    _ = (bisect, ops)


if __name__ == "__main__":
    main()
