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
    rng = random.Random(20260807)

    # 01: 样例（含负奇数与 0）
    write_case(out_dir, "01", [2, -3, 4, 1, 0, -5])

    # 02: 单元素负奇数
    write_case(out_dir, "02", [-7])

    # 03: 单元素偶数 0
    write_case(out_dir, "03", [0])

    # 04: 全部为奇数（正负交错）
    write_case(out_dir, "04", [9, -1, 5, -7, 3, -9, 1, -3, 11, -11])

    # 05: 全部为偶数（含 0 与负偶数）
    write_case(out_dir, "05", [8, -2, 0, -6, 4, 10, -4, 2, -8, 0])

    # 06: 已经满足奇前偶后
    write_case(out_dir, "06", [7, -5, 3, -1, 9, 11, 2, -4, 0, 6, -8, 10])

    # 07: 先全偶数后全奇数（重点检测组内稳定性）
    write_case(out_dir, "07", [20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1])

    # 08: 极值边界与正负奇偶混合
    write_case(
        out_dir,
        "08",
        [10**9, -10**9, 999999999, -999999999, 0, -1, 1, -2, 2, -999999997, 999999998],
    )

    # 09: 大值域压力测试 (n=18000, [-10^9, 10^9], 文件 < 220KB)
    arr9 = [rng.randint(-10**9, 10**9) for _ in range(18000)]
    write_case(out_dir, "09", arr9)

    # 10: 满规模性能测试 (n=45000, [-999, 999], 检验 O(n) 稳定划分，文件 < 210KB)
    arr10 = [rng.randint(-999, 999) for _ in range(45000)]
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
