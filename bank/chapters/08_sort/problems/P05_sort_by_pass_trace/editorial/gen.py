import os
import random
import sys


def write_case(out_dir: str, cid: str, mode: str, arr: list[int], gaps: list[int] | None = None) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{mode} {len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        if mode == "SHELL":
            assert gaps is not None
            f.write(f"{len(gaps)}\n")
            f.write(" ".join(map(str, gaps)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260805)

    # 01: INSERT 样例基础测试
    write_case(out_dir, "01", "INSERT", [5, 3, 4, 1, 2])

    # 02: SHELL 课件经典序列
    write_case(out_dir, "02", "SHELL", [49, 38, 65, 97, 76, 13, 27, 49], [4, 2, 1])

    # 03: INSERT 单元素特判 (n=1)
    write_case(out_dir, "03", "INSERT", [99])

    # 04: SHELL 单元素特判 (n=1, d=1)
    write_case(out_dir, "04", "SHELL", [-42], [1])

    # 05: INSERT 已有序与重复元素
    write_case(out_dir, "05", "INSERT", [1, 2, 2, 3, 5, 5, 5, 8, 9, 10])

    # 06: INSERT 严格逆序含负数
    write_case(out_dir, "06", "INSERT", [20, 15, 10, 5, 0, -1, -5, -10, -20, -30, -50, -100])

    # 07: SHELL Hibbard 增量 (7, 3, 1) 含负数与重复
    write_case(
        out_dir,
        "07",
        "SHELL",
        [12, -5, 7, 7, 0, -10, 3, 18, -5, 9, 1, 4, -2, 15, 6],
        [7, 3, 1],
    )

    # 08: SHELL 仅增量 1（退化为一趟完整直接插入）
    write_case(out_dir, "08", "SHELL", [9, 1, 8, 2, 7, 3, 6, 4, 5, 0], [1])

    # 09: INSERT 满规模随机 (n=100)
    arr9 = [rng.randint(-100000, 100000) for _ in range(100)]
    write_case(out_dir, "09", "INSERT", arr9)

    # 10: SHELL 满规模多增量 (n=100, d=50,25,12,6,3,1)
    arr10 = [rng.randint(-1000000, 1000000) for _ in range(100)]
    write_case(out_dir, "10", "SHELL", arr10, [50, 25, 12, 6, 3, 1])


if __name__ == "__main__":
    main()
