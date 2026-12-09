import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260125)

    # 01
    write_case(out_dir, "01", [5, 1, 1, 2, 0, 0, 3, 4])

    # 02: negatives & extremes
    write_case(out_dir, "02", [-50000, 50000, 0, -1, 1, -49999, 49999, -50000, 50000])

    # 03: single element
    write_case(out_dir, "03", [-42])

    # 04: all constant negative
    write_case(out_dir, "04", [-12345] * 6000)

    # 05: strictly descending
    write_case(out_dir, "05", [2500 - i for i in range(5000)])

    # 06: alternating min/max
    write_case(out_dir, "06", [-50000 if i % 2 == 0 else 50000 for i in range(10000)])

    # 07: tiny range heavy duplicates
    write_case(out_dir, "07", [rng.randint(-5, 5) for _ in range(12000)])

    # 08: large descending (22000 * ~6.5B <= 150KB)
    write_case(out_dir, "08", [50000 - i * 4 for i in range(22000)])

    # 09: large mostly equal with perturbations
    c09 = [0] * 24000
    for _ in range(1000):
        c09[rng.randint(0, 23999)] = rng.randint(-50000, 50000)
    write_case(out_dir, "09", c09)

    # 10: large random full range (25000 * ~6.5B <= 175KB)
    write_case(out_dir, "10", [rng.randint(-50000, 50000) for _ in range(25000)])


if __name__ == "__main__":
    main()
