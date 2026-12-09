# @ds-problem: 01_stl_simulation/P07_dedup_sort_random
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    arr = [int(data[i]) for i in range(1, n + 1)]

    # TODO: 去重并升序排序，输出个数与结果
    _ = arr
    sys.stdout.write("0\n\n")


if __name__ == "__main__":
    main()
