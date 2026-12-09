import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(arr)}\n")
        f.write(" ".join(map(str, arr)) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260145)

    # 01: LC sample
    write_case(out_dir, "01", [2, 7, 4, 1, 8, 1])

    # 02: all cancel to 0
    write_case(out_dir, "02", [10, 5, 5, 20, 20, 10])

    # 03: n=1 boundary
    write_case(out_dir, "03", [987654321])

    # 04: 2 stones with 10^9
    write_case(out_dir, "04", [1000000000, 999999999])

    # 05: one giant stone vs many small stones
    c05 = [1000000000] + [rng.randint(1, 1000) for _ in range(500)]
    rng.shuffle(c05)
    write_case(out_dir, "05", c05)

    # 06: odd count all identical
    write_case(out_dir, "06", [77777] * 999)

    # 07: arithmetic progression
    c07 = [i * 3 + 1 for i in range(1, 401)]
    rng.shuffle(c07)
    write_case(out_dir, "07", c07)

    # 08: n=15000 pairs + 1 leftover
    half = [rng.randint(1, 100000) for _ in range(7499)]
    c08 = half + half + [42, 42]
    rng.shuffle(c08)
    write_case(out_dir, "08", c08)

    # 09: n=20000 narrow repeated weights
    c09 = [rng.randint(1, 200) for _ in range(20000)]
    write_case(out_dir, "09", c09)

    # 10: n=18000 large random up to 10^9 (<= 185 KB)
    c10 = [rng.randint(1, 1000000000) for _ in range(18000)]
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
