import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    lines = [f"{len(a)} {len(b)}"]
    if a:
        lines.append(" ".join(str(x) for x in a))
    if b:
        lines.append(" ".join(str(x) for x in b))
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260217)

    # 01: 力扣样例 1
    write_case(out_dir, "01", [1, 2, 3], [2, 5, 6])

    # 02: m=0 边界（nums1 为空）
    write_case(out_dir, "02", [], [-5, 0, 1, 9])

    # 03: n=0 边界（nums2 为空）
    write_case(out_dir, "03", [-10, -2, 0, 7, 7], [])

    # 04: nums1 全部大于 nums2（检验 p2 剩余拷回前端）
    write_case(out_dir, "04", [100, 200, 300, 400], [-400, -300, -200, -100, 0])

    # 05: nums1 全部小于 nums2（检验 p1 剩余已在原位）
    write_case(out_dir, "05", [-1000000000, -50, -1], [0, 1, 50, 1000000000])

    # 06: 大量重复值与极端长度失衡（m=1, n=4000）
    write_case(out_dir, "06", [0], sorted(rng.randint(-50, 50) for _ in range(4000)))

    # 07: 完全交错锯齿合并（m=5000, n=5000）
    write_case(out_dir, "07", [2 * i - 5000 for i in range(5000)], [2 * i - 4999 for i in range(5000)])

    # 08: 全值域 ±10^9 大规模随机（m=7500, n=7500, ~165 KB）
    a08 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(7500))
    b08 = sorted(rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(7500))
    write_case(out_dir, "08", a08, b08)

    # 09: 大规模重度重复随机（m=14000, n=14000）
    a09 = sorted(rng.randint(-500, 500) for _ in range(14000))
    b09 = sorted(rng.randint(-500, 500) for _ in range(14000))
    write_case(out_dir, "09", a09, b09)

    # 10: 极限规模性能压测（m=16000, n=16000, ~175 KB）
    a10 = sorted(rng.randint(-9999, 9999) for _ in range(16000))
    b10 = sorted(rng.randint(-9999, 9999) for _ in range(16000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
