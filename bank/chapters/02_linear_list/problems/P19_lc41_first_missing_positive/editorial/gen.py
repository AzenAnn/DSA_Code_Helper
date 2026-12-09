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
    rng = random.Random(20260219)

    # 01: 力扣样例 2
    write_case(out_dir, "01", [3, 4, -1, 1])

    # 02: 单元素边界（[1] -> 2）
    write_case(out_dir, "02", [1])

    # 03: 全非正数与超大数（答案 = 1）
    write_case(out_dir, "03", [-1000000000, -5, 0, 0, 1000000000, 2, 3])

    # 04: 含大量重复正数（防 while a[i] != i+1 死循环！）
    write_case(out_dir, "04", [1, 1, 2, 2, 2, 3, 3, 5, 5, 1])

    # 05: 完整 1..n 逆序排列（答案 = n+1）
    write_case(out_dir, "05", list(range(100, 0, -1)))

    # 06: 仅缺失最后一个元素 n（含重复项替换）
    arr6 = list(range(1, 500)) + [1]
    rng.shuffle(arr6)
    write_case(out_dir, "06", arr6)

    # 07: 中等规模含负数、0、重复与大数，缺失中间某值（n=5000）
    miss7 = 3217
    arr7 = [x for x in range(1, 4000) if x != miss7]
    arr7 += [0, -1, -999999999, 1000000000] * 250 + [1]
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: 全值域 ±10^9 随机噪声 + 连续前段（n=15000, ~140 KB）
    arr8 = list(range(1, 7001)) + [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(8000)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: 大规模完整乱序 1..30000（答案 = 30001, ~175 KB）
    arr9 = list(range(1, 30001))
    rng.shuffle(arr9)
    write_case(out_dir, "09", arr9)

    # 10: 极限规模仅缺单一元素 29999 的乱序数组（n=30000, ~175 KB）
    arr10 = [x for x in range(1, 30001) if x != 29999] + [30001]
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
