import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, logs: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(logs)} {k}\n")
        for x in logs:
            f.write(f"{x}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260911)

    # 01: official sample
    write_case(out_dir, "01", 7, [232, 124, 456])

    # 02: impossible (sum < k -> 0)
    write_case(out_dir, "02", 100, [10, 20, 30, 39])

    # 03: exact boundary sum == k -> 1
    write_case(out_dir, "03", 100, [10, 20, 30, 40])

    # 04: n=1 single log
    write_case(out_dir, "04", 13, [100000000])

    # 05: k=1 -> max element
    write_case(out_dir, "05", 1, [5, 100, 99999999, 42, 777])

    # 06: extreme skew (many tiny logs + 3 giant logs)
    logs6 = [1] * 1000 + [90000000, 80000000, 70000000]
    rng.shuffle(logs6)
    write_case(out_dir, "06", 10, logs6)

    # 07: int32 count overflow test (many 10^8 logs, small k)
    logs7 = [100000000] * 500
    write_case(out_dir, "07", 50000000, logs7)

    # 08: medium random (n=6000)
    logs8 = [rng.randint(1, 10**6) for _ in range(6000)]
    write_case(out_dir, "08", 25000, logs8)

    # 09: large full-range random (n=18000, ~160KB)
    logs9 = [rng.randint(1, 10**8) for _ in range(18000)]
    write_case(out_dir, "09", 500000, logs9)

    # 10: large stress with k=10^8 (n=20000, ~180KB)
    logs10 = [rng.randint(10**7, 10**8) for _ in range(20000)]
    write_case(out_dir, "10", 10**8, logs10)


if __name__ == "__main__":
    main()
