import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        if arr:
            f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260907)

    # 01: 样例
    write_case(out_dir, "01", [100, 4, 200, 1, 3, 2])

    # 02: 空数组边界 (n=0 -> 0)
    write_case(out_dir, "02", [])

    # 03: 单元素极值 (-10^9 -> 1)
    write_case(out_dir, "03", [-10**9])

    # 04: 全部相同元素 (ans=1)
    write_case(out_dir, "04", [5] * 20)

    # 05: 跨 0 负数与重复元素混合 (-3..2 长度 6)
    arr5 = [0, 1, -1, 2, -2, -3, 0, -1, 10, 11, 10, -3, 2]
    rng.shuffle(arr5)
    write_case(out_dir, "05", arr5)

    # 06: 全部不相邻的偶数序列 (ans=1)
    arr6 = [2 * i for i in range(-50, 50)]
    rng.shuffle(arr6)
    write_case(out_dir, "06", arr6)

    # 07: 多段不同长度连续链 + 极值 (-10^9, 10^9)
    arr7 = (
        list(range(-10**9, -10**9 + 5))
        + list(range(10**9 - 7, 10**9 + 1))
        + list(range(-10, 3))
        + [500, 501, 502]
    )
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: 大量重复起点防退化测试 (10000 个 1 + 2..10001 -> ans=10001，检测是否遍历去重集合)
    arr8 = [1] * 10000 + list(range(2, 10002))
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: 大规模全连续乱序排列 (n=35000, 1..35000 打乱, 文件 < 210KB)
    arr9 = list(range(1, 35001))
    rng.shuffle(arr9)
    write_case(out_dir, "09", arr9)

    # 10: 满规模稠密随机簇含负数 (n=40000, [-9999, 9999], 文件 < 230KB)
    arr10 = [rng.randint(-9999, 9999) for _ in range(40000)]
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
