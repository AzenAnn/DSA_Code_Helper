import os
import random
import sys


def write_case(out_dir: str, cid: str, c_val: int, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {c_val}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260903)

    # 01: 样例
    write_case(out_dir, "01", 1, [1, 1, 2, 3])

    # 02: 单元素 (ans=0)
    write_case(out_dir, "02", 5, [10])

    # 03: 无解序列 (ans=0)
    write_case(out_dir, "03", 7, [1, 2, 3, 4, 5, 6, 15, 25, 35, 45])

    # 04: 全相等元素 (C>0 故 ans=0)
    write_case(out_dir, "04", 1, [5] * 20)

    # 05: 二分图式大量重复配对 (50 * 50 = 2500)
    arr5 = [0] * 50 + [100] * 50
    rng.shuffle(arr5)
    write_case(out_dir, "05", 100, arr5)

    # 06: 负数与 32 位加法溢出检验 (a[j]=10^9, C=10^9; a[j]=-10^9, a[i]=0)
    arr6 = [-10**9, -10**9, 0, 0, 0, 10**9, 10**9, -500000000, 500000000]
    rng.shuffle(arr6)
    write_case(out_dir, "06", 10**9, arr6)

    # 07: 带重复值的等差链
    arr7 = []
    for k in range(40):
        arr7.extend([k * 3 - 50] * rng.randint(1, 5))
    rng.shuffle(arr7)
    write_case(out_dir, "07", 3, arr7)

    # 08: 大值域随机与构造对 (n=18000, [-10^9, 10^9], 文件 < 220KB)
    c8 = 123456
    base8 = [rng.randint(-10**9, 10**9 - c8) for _ in range(9000)]
    arr8 = base8 + [x + c8 for x in base8[:4500]] + [rng.randint(-10**9, 10**9) for _ in range(4500)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", c8, arr8)

    # 09: 极大答案测试 (n=50000, 25000 个 1 和 25000 个 2 -> ans=625000000, 文件 ~100KB)
    arr9 = [1] * 25000 + [2] * 25000
    rng.shuffle(arr9)
    write_case(out_dir, "09", 1, arr9)

    # 10: 满规模稠密随机压力测试 (n=50000, [-500, 500], 文件 < 230KB)
    arr10 = [rng.randint(-500, 500) for _ in range(50000)]
    write_case(out_dir, "10", 17, arr10)


if __name__ == "__main__":
    main()
