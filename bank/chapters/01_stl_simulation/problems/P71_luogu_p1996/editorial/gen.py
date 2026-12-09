import os
import random
import sys


def write_case(out_dir: str, cid: str, n: int, m: int) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260171)

    cases = [
        ("01", 10, 3),        # 经典样例
        ("02", 1, 1),         # 最小边界 n=1, m=1
        ("03", 1, 7),         # 单人且 m > n
        ("04", 15, 1),        # m=1 顺序出圈
        ("05", 7, 7),         # m == n
        ("06", 8, 19),        # m 远大于 n，检验取模
        ("07", 100, 100),     # 原题上界 n=100, m=100
        ("08", 250, 17),      # 中等规模模拟
        ("09", 600, rng.randint(200, 900)),  # 较大规模随机步长
        ("10", 1000, 997),    # 最大规模 n=1000, 大质数步长 m=997
    ]
    for cid, n, m in cases:
        write_case(out_dir, cid, n, m)


if __name__ == "__main__":
    main()
