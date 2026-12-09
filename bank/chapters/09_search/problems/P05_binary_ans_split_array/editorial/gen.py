import os
import random
import sys


def write_case(out_dir: str, cid: str, m_val: int, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {m_val}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260905)

    # 01: 样例
    write_case(out_dir, "01", 3, [4, 2, 4, 5, 1])

    # 02: m = 1（整个数列合并为 1 段，结果为总和）
    write_case(out_dir, "02", 1, [3, 7, 2, 9, 1, 5, 8, 4, 6, 10])

    # 03: m = n（每元素自成一段，结果为最大值）
    write_case(out_dir, "03", 10, [15, 2, 99, 41, 7, 88, 3, 64, 12, 50])

    # 04: 单元素极值 (n=1, m=1)
    write_case(out_dir, "04", 1, [10**9])

    # 05: 全部相等元素非整除分段 (n=100, m=7, all 10 -> ceil(100/7)*10 = 150)
    write_case(out_dir, "05", 7, [10] * 100)

    # 06: 单个超大元素主导答案下界
    arr6 = [rng.randint(1, 20) for _ in range(49)]
    arr6.insert(25, 100000)
    write_case(out_dir, "06", 5, arr6)

    # 07: 64 位整数溢出专项检验 (n=20, m=3, 元素均在 10^9 附近，答案 > 6e9)
    arr7 = [10**9 - i * 1000 for i in range(20)]
    write_case(out_dir, "07", 3, arr7)

    # 08: 单调递增序列 (n=1000, m=25)
    write_case(out_dir, "08", 25, list(range(1, 1001)))

    # 09: 大值域压力测试 (n=20000, m=100, a_i <= 10^9, 文件 < 215KB)
    arr9 = [rng.randint(1, 10**9) for _ in range(20000)]
    write_case(out_dir, "09", 100, arr9)

    # 10: 满规模性能测试 (n=50000, m=500, a_i in [1, 999], 文件 < 200KB)
    arr10 = [rng.randint(1, 999) for _ in range(50000)]
    write_case(out_dir, "10", 500, arr10)


if __name__ == "__main__":
    main()
