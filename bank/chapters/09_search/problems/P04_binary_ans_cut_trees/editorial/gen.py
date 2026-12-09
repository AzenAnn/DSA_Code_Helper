import os
import random
import sys


def write_case(out_dir: str, cid: str, m_val: int, heights: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(heights)} {m_val}\n")
        f.write(" ".join(map(str, heights)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260904)

    # 01: 样例 1
    write_case(out_dir, "01", 7, [20, 15, 10, 17])

    # 02: 经典样例 2
    write_case(out_dir, "02", 20, [4, 42, 40, 26, 46])

    # 03: 单棵树边界
    write_case(out_dir, "03", 5, [100])

    # 04: 必须锯到地面 H=0 (M = sum(h))
    arr4 = [12, 34, 56, 78, 90, 0, 15]
    write_case(out_dir, "04", sum(arr4), arr4)

    # 05: M=1 边界（答案应为 max(h)-1）
    write_case(out_dir, "05", 1, [10, 20, 30, 1000000000, 50])

    # 06: 所有树等高 (n=100, h=1000, M=250 -> H=997)
    write_case(out_dir, "06", 250, [1000] * 100)

    # 07: 大高度防 32 位累加溢出 (n=1000, h ~ 10^9, M = 2*10^9)
    arr7 = [rng.randint(8 * 10**8, 10**9) for _ in range(1000)]
    write_case(out_dir, "07", 2 * 10**9, arr7)

    # 08: 含大量 0 高度树与偏斜高度分布 (n=500)
    arr8 = [0] * 250 + [rng.randint(1, 50) for _ in range(200)] + [rng.randint(10000, 50000) for _ in range(50)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", 500000, arr8)

    # 09: 大值域压力测试 (n=20000, h up to 10^9, M=2*10^9, 文件 < 215KB)
    arr9 = [rng.randint(0, 10**9) for _ in range(20000)]
    write_case(out_dir, "09", 2 * 10**9, arr9)

    # 10: 满规模性能测试 (n=50000, h in [0, 9999], 文件 < 245KB)
    arr10 = [rng.randint(0, 9999) for _ in range(50000)]
    write_case(out_dir, "10", 80000000, arr10)


if __name__ == "__main__":
    main()
