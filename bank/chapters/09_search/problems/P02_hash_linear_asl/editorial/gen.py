import os
import random
import sys


def write_case(out_dir: str, cid: str, m: int, p: int, keys: list[int]) -> None:
    in_path = os.path.join(out_dir, f"{cid}.in")
    with open(in_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{m} {p} {len(keys)}\n")
        f.write(" ".join(map(str, keys)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260902)

    # 01: 课件经典例题 (m=12, p=11, n=8)
    write_case(out_dir, "01", 12, 11, [19, 13, 33, 2, 6, 29, 17, 5])

    # 02: 课件第二例题 (m=16, p=13, n=7，检验 m != p)
    write_case(out_dir, "02", 16, 13, [18, 75, 60, 43, 54, 90, 46])

    # 03: 含关键字 0 与表尾回绕至表头探测测试 (m=10, p=7, n=7)
    write_case(out_dir, "03", 10, 7, [6, 13, 20, 27, 34, 0, 7])

    # 04: 大表高装填因子测试 (m=1009, p=997, n=700)
    keys4 = rng.sample(range(0, 1000000), 700)
    write_case(out_dir, "04", 1009, 997, keys4)


if __name__ == "__main__":
    main()
