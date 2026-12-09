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
    rng = random.Random(20260802)

    # 01: 基础含重复值（检验相等不算逆序）
    write_case(out_dir, "01", [5, 4, 2, 6, 3, 1, 4, 2])

    # 02: 全相等边界（逆序对为 0）
    write_case(out_dir, "02", [7, 7, 7, 7, 7, 7, 7])

    # 03: 中等规模含负数与重复值
    arr3 = [rng.randint(-1000, 1000) for _ in range(5000)]
    write_case(out_dir, "03", arr3)

    # 04: 大规模严格降序（n=70000，逆序对 2,449,965,000 > INT_MAX，必考 long long）
    arr4 = list(range(70000, 0, -1))
    write_case(out_dir, "04", arr4)


if __name__ == "__main__":
    main()
