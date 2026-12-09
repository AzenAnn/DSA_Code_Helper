import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(str(x) for x in arr) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260214)

    # 01: 力扣经典样例
    write_case(out_dir, "01", [0, 1, 0, 3, 12])

    # 02: 单元素 0 与全 0 数组
    write_case(out_dir, "02", [0, 0, 0, 0, 0, 0])

    # 03: 完全不含 0（含负数与极值）
    write_case(out_dir, "03", [-1000000000, -5, 1, 42, 1000000000])

    # 04: 连续多个 0 夹在首部、中部与尾部
    write_case(out_dir, "04", [0, 0, -7, 0, 0, 0, 8, -3, 0, 0, 9, 0])

    # 05: 所有 0 全部在前半段，非零全在后半段
    write_case(out_dir, "05", [0] * 50 + list(range(-25, 0)) + list(range(1, 26)))

    # 06: 严格零非零交替（防边删边跳过紧邻 0 的错误写法）
    arr6 = []
    for i in range(1, 501):
        arr6.append(0)
        arr6.append(i if i % 2 else -i)
    write_case(out_dir, "06", arr6)

    # 07: 大值域 [-10^9, 10^9] 混合（n=10000, ~100 KB）
    arr7 = [
        0 if rng.random() < 0.35 else rng.randint(-1_000_000_000, 1_000_000_000)
        for _ in range(10000)
    ]
    write_case(out_dir, "07", arr7)

    # 08: 90% 为 0 的稀疏非零数组（n=25000）
    arr8 = [0 if rng.random() < 0.9 else rng.randint(-99999, 99999) for _ in range(25000)]
    write_case(out_dir, "08", arr8)

    # 09: 极少 0（仅 1% 为 0，n=20000）
    arr9 = [0 if rng.random() < 0.01 else rng.randint(-9999, 9999) for _ in range(20000)]
    write_case(out_dir, "09", arr9)

    # 10: 极限规模性能压测（n=35000，卡 O(n^2) 冒泡/前移，~150 KB）
    arr10 = [0 if rng.random() < 0.5 else rng.randint(-9999, 9999) for _ in range(35000)]
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
