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
    rng = random.Random(20260218)

    # 01: 单主元素样例
    write_case(out_dir, "01", [3, 2, 3])

    # 02: 最小长度 n=1 与两个主元素边界
    write_case(out_dir, "02", [-1000000000])

    # 03: 恰好等于 floor(n/3) 不应入选 -> NONE
    write_case(out_dir, "03", [1, 1, 2, 2, 3, 3])

    # 04: 经典摩尔投票分支顺序陷阱（先判 cnt==0 会把同一数放进两个槽）
    write_case(out_dir, "04", [2, 1, 1, 3, 1, 4, 5, 6])

    # 05: 两个主元素均存在，且含 0 与负数（检验 cand 初值 0 不误判）
    write_case(out_dir, "05", [0, -5, 0, -5, 7, 0, -5, 0, -5, 9])

    # 06: 全 0 与非 0 假候选（无主元素，检验必须第二遍核验）
    write_case(out_dir, "06", [0, 0, 1, 1, 2, 2, 3, 3, 4])

    # 07: 两个主元素恰好各出现 floor(n/3)+1 次（n=3000，各 1001 次）
    arr7 = [-999999999] * 1001 + [999999999] * 1001 + [rng.randint(-100, 100) for _ in range(998)]
    rng.shuffle(arr7)
    write_case(out_dir, "07", arr7)

    # 08: 全值域 ±10^9，1 个主元素压线出现 n//3 + 1 次（n=15000, ~160 KB）
    arr8 = [777777777] * 5001 + [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(9999)]
    rng.shuffle(arr8)
    write_case(out_dir, "08", arr8)

    # 09: 大规模无主元素（三等分恰好各 10000 次 -> NONE，n=30000）
    arr9 = [-10] * 10000 + [0] * 10000 + [10] * 10000
    rng.shuffle(arr9)
    write_case(out_dir, "09", arr9)

    # 10: 极限规模两个主元素性能压测（n=30000, ~165 KB）
    arr10 = [2026] * 11000 + [-2026] * 11000 + [rng.randint(-9999, 9999) for _ in range(8000)]
    rng.shuffle(arr10)
    write_case(out_dir, "10", arr10)


if __name__ == "__main__":
    main()
