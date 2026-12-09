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
    rng = random.Random(20260213)

    # 01: 经典样例
    write_case(out_dir, "01", [4, 2, 5, 7])

    # 02: 最小长度 n=2 需交换
    write_case(out_dir, "02", [3, 0])

    # 03: 已完全满足要求（无需交换）
    write_case(out_dir, "03", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])

    # 04: 全部错位（偶数位全奇、奇数位全偶）
    write_case(out_dir, "04", [1, 0, 3, 2, 5, 4, 7, 6, 9, 8])

    # 05: 前半全偶、后半全奇（含重复元素 0 与 1）
    write_case(out_dir, "05", [0, 0, 2, 2, 4, 4, 1, 1, 3, 3, 5, 5])

    # 06: 前半全奇、后半全偶，含大值 100000
    write_case(out_dir, "06", [99999, 99997, 99995, 1, 100000, 99998, 0, 2])

    # 07: 中等规模随机打乱（n=1000）
    ev7 = [rng.randint(0, 50000) * 2 for _ in range(500)]
    od7 = [rng.randint(0, 49999) * 2 + 1 for _ in range(500)]
    arr7 = ev7 + od7
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: 大规模全部错位（n=8000）
    arr8 = []
    for k in range(4000):
        arr8.append(2 * k + 1)
        arr8.append(2 * k)
    write_case(out_dir, "08", arr8)

    # 09: 大规模高重复随机（n=16000）
    ev9 = [rng.choice([0, 2, 4, 100, 100000]) for _ in range(8000)]
    od9 = [rng.choice([1, 3, 5, 101, 99999]) for _ in range(8000)]
    arr9 = ev9 + od9
    rng.shuffle(arr9)
    write_case(out_dir, "09", arr9)

    # 10: 极限规模全值域随机（n=20000, ~120 KB）
    ev10 = [rng.randint(0, 50000) * 2 for _ in range(10000)]
    od10 = [rng.randint(0, 49999) * 2 + 1 for _ in range(10000)]
    arr10 = ev10 + od10
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
