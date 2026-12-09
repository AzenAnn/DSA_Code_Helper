# @ds-problem: 01_stl_simulation/P51_luogu_p4305
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    idx = 0
    t = int(data[idx])
    idx += 1
    for _ in range(t):
        n = int(data[idx])
        idx += 1
        arr = [int(x) for x in data[idx : idx + n]]
        idx += n
        # TODO: 保序去重并输出本组结果
        _ = arr


if __name__ == "__main__":
    main()
