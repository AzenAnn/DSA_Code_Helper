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
    rng = random.Random(20260806)

    # 01: 样例
    write_case(out_dir, "01", [3, 0, 6, 1, 5])

    # 02: 全 0 引用
    write_case(out_dir, "02", [0] * 10)

    # 03: 单篇论文引用为 0
    write_case(out_dir, "03", [0])

    # 04: 单篇论文超高引用 (c=100000 -> h=1)
    write_case(out_dir, "04", [100000])

    # 05: 全部引用 >= n (n=20 -> h=20)
    write_case(out_dir, "05", [100000] * 20)

    # 06: 常见陷阱小数据 ([1, 3, 1] 扩展)
    write_case(out_dir, "06", [1, 3, 1, 0, 1, 2, 1])

    # 07: 精确边界构造（恰好 37 篇 >= 37，其余均为 36）
    arr7 = [37] * 36 + [1000] + [36] * 63
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: 长尾偏斜分布（少量 10^5 高引 + 大量低引，n=1000）
    arr8 = [rng.randint(50000, 100000) for _ in range(40)] + [rng.randint(0, 10) for _ in range(960)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: 大值域压力测试 (n=35000, c in [0, 100000], 文件 < 230KB)
    arr9 = [rng.randint(0, 100000) for _ in range(35000)]
    write_case(out_dir, "09", arr9)

    # 10: 满规模性能测试 (n=50000, c in [0, 999], 文件 < 210KB)
    arr10 = [rng.randint(0, 999) for _ in range(50000)]
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
