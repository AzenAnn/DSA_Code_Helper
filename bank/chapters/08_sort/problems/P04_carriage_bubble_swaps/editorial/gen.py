import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260804)

    # 01: 样例完全逆序排列
    write_case(out_dir, "01", [4, 3, 2, 1])

    # 02: 已经有序（0 次交换）
    write_case(out_dir, "02", list(range(1, 11)))

    # 03: 单元素边界
    write_case(out_dir, "03", [42])

    # 04: 两元素逆序与负数
    write_case(out_dir, "04", [10, -5])

    # 05: 全部相等（检验相等时不交换）
    write_case(out_dir, "05", [7] * 20)

    # 06: 含负数与重复元素的小规模序列
    write_case(out_dir, "06", [5, -3, 2, -3, 0, 5, -10, 2, 1, 0, -1, 4, 4, -3, 2])

    # 07: 基本有序序列（仅局部逆序，检验提前终止优化）
    arr7 = list(range(1, 101))
    for idx in [5, 19, 42, 67, 88, 98]:
        arr7[idx], arr7[idx + 1] = arr7[idx + 1], arr7[idx]
    write_case(out_dir, "07", arr7)

    # 08: 随机排列 (n=500)
    arr8 = list(range(1, 501))
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: 最坏情况完全逆序 (n=2000, swaps=1999000)
    write_case(out_dir, "09", list(range(2000, 0, -1)))

    # 10: 满规模含负数与重复值随机序列 (n=2000)
    arr10 = [rng.randint(-10**9, 10**9) for _ in range(1800)] + [rng.choice([-5, 0, 5, 10**9, -10**9]) for _ in range(200)]
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
