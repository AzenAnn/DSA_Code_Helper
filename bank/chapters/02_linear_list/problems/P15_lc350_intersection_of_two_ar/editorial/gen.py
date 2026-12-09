import os
import random
import sys


def write_case(out_dir: str, cid: str, a: list[int], b: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(a)} {len(b)}\n")
        f.write(" ".join(str(x) for x in a) + "\n")
        f.write(" ".join(str(x) for x in b) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260215)

    # 01: 力扣样例 1
    write_case(out_dir, "01", [1, 2, 2, 1], [2, 2])

    # 02: 力扣样例 2
    write_case(out_dir, "02", [4, 9, 5], [9, 4, 9, 8, 4])

    # 03: 完全无交集 -> EMPTY
    write_case(out_dir, "03", [-10, -5, 0, 2, 4], [-9, -1, 1, 3, 5, 10])

    # 04: 全部为同一重复元素（检验取 min 频次而非去重）
    write_case(out_dir, "04", [7] * 8, [7] * 5)

    # 05: 含负数与 ±10^9 极值，重复次数不等
    write_case(
        out_dir,
        "05",
        [-1000000000, -1000000000, 0, 0, 0, 1000000000, 42],
        [1000000000, 1000000000, 0, 0, -1000000000, -42],
    )

    # 06: 极端长度失衡（n=1, m=5000）
    b06 = [rng.randint(-50, 50) for _ in range(5000)]
    b06[2500] = 999
    write_case(out_dir, "06", [999], b06)

    # 07: 两数组完全互为逆序且完全相同（n=3000, m=3000）
    a07 = [i // 3 - 500 for i in range(3000)]
    b07 = list(reversed(a07))
    write_case(out_dir, "07", a07, b07)

    # 08: 全值域 ±10^9 大规模随机含公共子集（n=6000, m=6000）
    pool = [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(2500)]
    a08 = [rng.choice(pool) for _ in range(6000)]
    b08 = [rng.choice(pool) if rng.random() < 0.7 else rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(6000)]
    write_case(out_dir, "08", a08, b08)

    # 09: 大规模高重复频次交集（n=15000, m=15000）
    a09 = [rng.randint(-200, 200) for _ in range(15000)]
    b09 = [rng.randint(-150, 250) for _ in range(15000)]
    write_case(out_dir, "09", a09, b09)

    # 10: 极限规模性能压测（n=16000, m=16000，卡 O(nm) 暴力匹配，~175 KB）
    a10 = [rng.randint(-9999, 9999) for _ in range(16000)]
    b10 = [rng.randint(-9999, 9999) for _ in range(16000)]
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
