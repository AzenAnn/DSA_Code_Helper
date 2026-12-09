import os
import random
import sys


def rotate_right(arr: list[int], k: int) -> list[int]:
    n = len(arr)
    if n == 0:
        return []
    k %= n
    if k == 0:
        return list(arr)
    return arr[-k:] + arr[:-k]


def write_case(out_dir: str, cid: str, arr: list[int], queries: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)} {len(queries)}\n")
        f.write(" ".join(map(str, arr)) + "\n")
        for x in queries:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260906)

    # 01: 样例
    write_case(out_dir, "01", [4, 5, 6, 7, 0, 1, 2], [0, 3, 4, 2])

    # 02: 单元素数组边界
    write_case(out_dir, "02", [42], [41, 42, 43])

    # 03: 两元素旋转数组 [2, 1]
    write_case(out_dir, "03", [2, 1], [1, 2, 0, 3])

    # 04: 完全未旋转 (k=0, min_idx=0)
    arr4 = [i * 3 - 10 for i in range(15)]
    write_case(out_dir, "04", arr4, [arr4[0], arr4[-1], arr4[7], -11, 100, -9, arr4[1], arr4[-2], 0, 2])

    # 05: 右旋 1 位 (min_idx=1)
    arr5 = rotate_right(list(range(10, 40, 2)), 1)
    write_case(out_dir, "05", arr5, [arr5[0], arr5[1], arr5[-1], arr5[8], 9, 11, 38, 40, 20, 21])

    # 06: 左旋 1 位 / 右旋 n-1 位 (min_idx=n-1)
    arr6 = rotate_right(list(range(1, 31, 2)), 14)
    write_case(out_dir, "06", arr6, [arr6[0], arr6[-1], arr6[-2], arr6[7], 0, 2, 29, 30, 15, 16])

    # 07: 含负数与极值 [-10^9, 10^9]
    base7 = sorted([-10**9, -999999999, -500000000, -100, -5, -1, 0, 1, 5, 100, 500000000, 999999999, 10**9])
    arr7 = rotate_right(base7, 5)
    write_case(
        out_dir,
        "07",
        arr7,
        [-10**9, 10**9, 0, -1, 1, -2, 2, -999999998, 999999999, arr7[0], arr7[-1], 500000000, -500000000, 7, -7],
    )

    # 08: 中规模拐点附近边界密集查询 (n=500, q=200)
    base8 = sorted(rng.sample(range(-10000, 10000), 500))
    arr8 = rotate_right(base8, 173)
    pivot8 = 173
    q8 = [
        arr8[0], arr8[1], arr8[-1], arr8[-2],
        arr8[pivot8], arr8[pivot8 - 1], arr8[pivot8 + 1],
        arr8[pivot8] - 1, arr8[pivot8 - 1] + 1,
    ]
    while len(q8) < 200:
        if rng.random() < 0.6:
            q8.append(rng.choice(arr8))
        else:
            q8.append(rng.randint(-10500, 10500))
    write_case(out_dir, "08", arr8, q8)

    # 09: 大值域压力测试 (n=10000, q=10000, [-10^9, 10^9], 文件 < 230KB)
    base9 = sorted(rng.sample(range(-10**9, 10**9), 10000))
    arr9 = rotate_right(base9, 6123)
    q9 = [rng.choice(arr9) if i % 2 == 0 else rng.randint(-10**9, 10**9) for i in range(10000)]
    write_case(out_dir, "09", arr9, q9)

    # 10: 高查询量性能测试 (n=25000, q=12000, [0, 50000], 文件 < 230KB)
    base10 = sorted(rng.sample(range(0, 50001), 25000))
    arr10 = rotate_right(base10, 14321)
    q10 = [rng.choice(arr10) if i % 2 == 0 else rng.randint(-50, 50050) for i in range(12000)]
    write_case(out_dir, "10", arr10, q10)


if __name__ == "__main__":
    main()
