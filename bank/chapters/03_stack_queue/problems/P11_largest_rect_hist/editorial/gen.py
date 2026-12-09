import os
import random
import sys


def write_case(out_dir: str, cid: str, arr: list[int]) -> None:
    content = f"{len(arr)}\n" + " ".join(map(str, arr)) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260311)

    # Case 01: basic sample
    write_case(out_dir, "01", [2, 1, 5, 6, 2, 3])

    # Case 02: single zero bar
    write_case(out_dir, "02", [0])

    # Case 03: zeros splitting regions + single tall spike
    write_case(out_dir, "03", [0, 0, 5, 4, 0, 1000000000, 0, 3, 3, 3, 0, 0])

    # Case 04: strictly increasing (n = 2000)
    write_case(out_dir, "04", list(range(1, 2001)))

    # Case 05: strictly decreasing (n = 2000)
    write_case(out_dir, "05", list(range(2000, 0, -1)))

    # Case 06: equal plateaus split by zeros
    c6 = [50] * 300 + [0] + [35] * 500 + [0] + [100] * 180 + [50] * 250
    write_case(out_dir, "06", c6)

    # Case 07: mountain and V-shape concatenated
    mountain = list(range(1, 1001)) + list(range(1000, 0, -1))
    vshape = list(range(1000, 100, -1)) + list(range(101, 1001))
    write_case(out_dir, "07", mountain + [50] + vshape)

    # Case 08: 64-bit long long overflow test (n = 20000, h ~ 10^9, ~210 KB)
    c8 = [rng.randint(800000000, 1000000000) for _ in range(20000)]
    write_case(out_dir, "08", c8)

    # Case 09: random medium-large (n = 30000, h in [0, 99999])
    c9 = [0 if rng.random() < 0.01 else rng.randint(1, 99999) for _ in range(30000)]
    write_case(out_dir, "09", c9)

    # Case 10: max n = 50000 stress test (h in [0, 999], ~195 KB)
    c10 = []
    for i in range(50000):
        # combine smooth wave + random noise to create many non-trivial spans
        base = 400 + (i % 500) if (i // 500) % 2 == 0 else 899 - (i % 500)
        noise = rng.randint(-50, 50)
        c10.append(max(0, min(999, base + noise)))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
