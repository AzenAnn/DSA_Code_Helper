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
    rng = random.Random(20260803)

    # 01: 课件经典例题（10 个元素）
    write_case(out_dir, "01", [1, 2, 9, 11, 4, 6, 8, 10, 16, 5])

    # 02: 课件第二组含重复元素例题
    write_case(out_dir, "02", [49, 38, 65, 97, 76, 13, 27, 49])

    # 03: 含负数与已升序序列（需要频繁筛选）
    arr3 = [i * 3 - 1500 for i in range(1000)]
    write_case(out_dir, "03", arr3)

    # 04: 大规模随机性能测试 (n=50000)
    arr4 = [rng.randint(-10**9, 10**9) for _ in range(50000)]
    write_case(out_dir, "04", arr4)


if __name__ == "__main__":
    main()
