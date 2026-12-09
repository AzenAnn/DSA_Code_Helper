# @ds-problem: 01_stl_simulation/P60_lc981_time_based_key_value_s
import bisect
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    idx = 1
    # TODO: 维护键值时间版本，处理 SET 和 GET 操作
    _ = (bisect, q, idx)


if __name__ == "__main__":
    main()
