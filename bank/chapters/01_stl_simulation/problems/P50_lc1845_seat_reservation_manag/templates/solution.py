# @ds-problem: 01_stl_simulation/P50_lc1845_seat_reservation_manag
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])

    # TODO: 使用最小堆维护最小可预约座位并处理 q 次操作
    _ = (n, q)


if __name__ == "__main__":
    main()
