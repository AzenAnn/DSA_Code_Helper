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
    rng = random.Random(20260220)

    # 01: 力扣样例 1（总长奇数）
    write_case(out_dir, "01", [1, 3], [2])

    # 02: 力扣样例 2（总长偶数，结果含 .5）
    write_case(out_dir, "02", [1, 2], [3, 4])

    # 03: 一空一非空（偶数长、含负数）
    write_case(out_dir, "03", [], [-10, -3, 0, 5])

    # 04: 另一空一非空（单元素边界）
    write_case(out_dir, "04", [-1000000], [])

    # 05: 完全不重叠（A 全体大于 B，检验 i=0 哨兵边界）
    write_case(out_dir, "05", [100, 200, 300, 400, 500], [-500, -400, -300, -200, -100, 0])

    # 06: 含大量重复元素与负零混合（中位数在相等块中）
    write_case(out_dir, "06", [-5, -5, 0, 0, 0, 7], [-5, 0, 0, 7, 7, 7])

    # 07: 极端长度失衡（m=1, n=5000，且单元素落于中位附近）
    b07 = sorted(rng.randint(-10000, 10000) for _ in range(5000))
    write_case(out_dir, "07", [b07[2500] + 1], b07)

    # 08: 等长完全交错（408 真题经典情景：m=5000, n=5000）
    write_case(out_dir, "08", [2 * i - 5000 for i in range(5000)], [2 * i - 4999 for i in range(5000)])

    # 09: 大规模非等长全值域随机（m=8000, n=15000，总长奇数，~170 KB）
    a09 = sorted(rng.randint(-1_000_000, 1_000_000) for _ in range(8000))
    b09 = sorted(rng.randint(-1_000_000, 1_000_000) for _ in range(15000))
    write_case(out_dir, "09", a09, b09)

    # 10: 极限规模等长全值域随机（m=12000, n=12000，总长偶数，~180 KB）
    a10 = sorted(rng.randint(-1_000_000, 1_000_000) for _ in range(12000))
    b10 = sorted(rng.randint(-1_000_000, 1_000_000) for _ in range(12000))
    write_case(out_dir, "10", a10, b10)


if __name__ == "__main__":
    main()
