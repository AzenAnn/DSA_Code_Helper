# @ds-problem: 01_stl_simulation/P68_lc1094_car_pooling
import heapq
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    capacity = int(data[1])
    trips = []
    idx = 2
    for _ in range(n):
        num = int(data[idx])
        frm = int(data[idx + 1])
        to = int(data[idx + 2])
        idx += 3
        trips.append((num, frm, to))

    # TODO: 模拟上下车并输出 true 或 false
    _ = (heapq, capacity, trips)


if __name__ == "__main__":
    main()
