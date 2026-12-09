# @ds-problem: 01_stl_simulation/P04_locker_queries
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    q = int(data[1])
    lockers: dict[tuple[int, int], int] = {}
    idx = 2
    out = []
    for _ in range(q):
        op = int(data[idx])
        i = int(data[idx + 1])
        j = int(data[idx + 2])
        if op == 1:
            k = int(data[idx + 3])
            idx += 4
            # TODO: 更新或清空 (i, j)
            _ = (n, i, j, k, lockers)
        else:
            idx += 3
            # TODO: 查询 (i, j)，默认返回 0
            out.append("0")
    if out:
        sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
