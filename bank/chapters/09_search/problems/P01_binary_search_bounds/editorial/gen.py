import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int], queries: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {len(queries)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        for x in queries:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260901)

    # 01: 基础重复值与缺失值查询
    write_case(out_dir, "01", [1, 2, 2, 2, 4, 5, 5, 9], [2, 5, 3, 0, 9, 1, 10])

    # 02: 全相等数组与首尾边界
    write_case(out_dir, "02", [42] * 10, [41, 42, 43])

    # 03: 含负数与极值区间（防溢出）
    arr3 = sorted([-10**9, -10**9, -500, -500, -1, 0, 0, 0, 10**9, 10**9])
    write_case(out_dir, "03", arr3, [-10**9 - 1 if False else -10**9, -500, -2, 0, 1, 10**9])

    # 04: 大规模查询性能测试 (n=50000, q=30000)
    n4 = 50000
    q4 = 30000
    arr4 = sorted(rng.randint(-10000, 10000) for _ in range(n4))
    queries4 = [rng.randint(-10500, 10500) for _ in range(q4)]
    write_case(out_dir, "04", arr4, queries4)


if __name__ == "__main__":
    main()
