# @ds-problem: 01_stl_simulation/P06_score_cutoff_sort
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    m = int(data[1])
    candidates = []
    idx = 2
    for _ in range(n):
        cid = int(data[idx])
        score = int(data[idx + 1])
        idx += 2
        candidates.append((cid, score))

    # TODO: 按 (-score, cid) 排序，确定分数线 k = m * 3 // 2 并输出所有达线选手
    _ = (m, candidates)
    sys.stdout.write("0 0\n")


if __name__ == "__main__":
    main()
