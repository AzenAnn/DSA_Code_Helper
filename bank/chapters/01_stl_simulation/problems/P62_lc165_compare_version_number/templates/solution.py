# @ds-problem: 01_stl_simulation/P62_lc165_compare_version_number
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    idx = 1
    for _ in range(t):
        v1 = data[idx]
        v2 = data[idx + 1]
        idx += 2
        # TODO: 比较 v1 与 v2，输出 -1 / 0 / 1
        _ = (v1, v2)


if __name__ == "__main__":
    main()
