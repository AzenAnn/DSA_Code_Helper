import os
import random
import sys


def write_case(out_dir: str, cid: str, n: int, k: int, arr: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {k}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260801)

    # 01: 基础含重复元素
    write_case(out_dir, "01", 9, 4, [3, 2, 3, 1, 2, 4, 5, 5, 6])

    # 02: 边界与负数（求最小元素 k = n）
    arr2 = [-1000000000, 1000000000, 0, -5, 7, -5, 42, -999999999]
    write_case(out_dir, "02", len(arr2), len(arr2) - 1, arr2)

    # 03: 已排序且大量重复元素（反制朴素首元素基准快排）
    arr3 = [i // 400 - 25 for i in range(20000)]
    write_case(out_dir, "03", len(arr3), 12345, arr3)

    # 04: 大规模随机性能测试
    n4 = 100000
    arr4 = [rng.randint(-10**9, 10**9) for _ in range(n4)]
    write_case(out_dir, "04", n4, 37219, arr4)


if __name__ == "__main__":
    main()
