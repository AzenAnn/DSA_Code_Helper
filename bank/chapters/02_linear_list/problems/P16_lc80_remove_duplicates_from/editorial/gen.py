import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(str(x) for x in arr) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260216)

    # 01: 力扣样例 1
    write_case(out_dir, "01", [1, 1, 1, 2, 2, 3])

    # 02: 力扣样例 2
    write_case(out_dir, "02", [0, 0, 1, 1, 1, 1, 2, 3, 3])

    # 03: 单元素与双元素最小边界
    write_case(out_dir, "03", [-42])

    # 04: 全部元素相等（保留恰好 2 个）
    write_case(out_dir, "04", [999] * 50)

    # 05: 严格递增无重复（全部保留）
    write_case(out_dir, "05", [-1000000000, -100, -1, 0, 1, 100, 1000000000])

    # 06: 每个值恰好出现 2 次与 3 次交替
    arr6 = []
    for v in range(-20, 20):
        arr6.extend([v] * (2 if v % 2 == 0 else 3))
    write_case(out_dir, "06", arr6)

    # 07: 大值域 ±10^9 随机重复段（n=10000）
    arr7 = []
    vals = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(3000))
    for v in vals:
        arr7.extend([v] * rng.randint(1, 5))
    arr7 = arr7[:10000]
    write_case(out_dir, "07", arr7)

    # 08: 长重复块压缩（50 个不同值各重复 300 次，n=15000）
    arr8 = []
    for v in range(-25, 25):
        arr8.extend([v * 10] * 300)
    write_case(out_dir, "08", arr8)

    # 09: 大规模随机排序数组（n=25000，中度重复）
    arr9 = sorted(rng.randint(-5000, 5000) for _ in range(25000))
    write_case(out_dir, "09", arr9)

    # 10: 极限规模压测（n=30000，卡 O(n^2) 原地 erase，~165 KB）
    arr10 = sorted(rng.randint(-8000, 8000) for _ in range(30000))
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
