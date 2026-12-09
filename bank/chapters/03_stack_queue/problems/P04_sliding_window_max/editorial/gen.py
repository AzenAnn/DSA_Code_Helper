import os
import random
import sys


def write_case(out_dir: str, cid: str, k: int, arr: list[int]) -> None:
    content = f"{len(arr)} {k}\n" + " ".join(map(str, arr)) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260304)

    # 01: basic sample
    write_case(out_dir, "01", 3, [1, 3, -1, -3, 5, 3, 6, 7])

    # 02: k = 1 with extremes
    write_case(out_dir, "02", 1, [9, -2, 0, 1000000000, -1000000000, 42])

    # 03: all negative & k = n
    write_case(out_dir, "03", 10, [-100, -50, -3, -999, -7, -1000000000, -2, -88, -15, -4])

    # 04: n = 1, k = 1
    write_case(out_dir, "04", 1, [-1000000000])

    # 05: strictly increasing (n = 5000, k = 500)
    write_case(out_dir, "05", 500, list(range(-2500, 2500)))

    # 06: strictly decreasing + plateaus (stress pop_front & equality)
    n6 = 20000
    a6 = [n6 - i for i in range(n6 // 2)] + [777] * (n6 // 2)
    write_case(out_dir, "06", 5000, a6)

    # 07: sawtooth oscillating (n = 15000, k = 3000)
    a7 = [(i % 997) * (1 if i % 2 == 0 else -1) for i in range(15000)]
    write_case(out_dir, "07", 3000, a7)

    # 08: strictly decreasing anti-O(nk) (n = 40000, k = 20000, compact <= 240KB)
    write_case(out_dir, "08", 20000, [40000 - i for i in range(40000)])

    # 09: large full-range random (n = 21000, k = 7000, ~220KB)
    write_case(out_dir, "09", 7000, [rng.randint(-10**9, 10**9) for _ in range(21000)])

    # 10: large O(n) stress test (n = 50000, k = 18000, compact <= 230KB)
    write_case(out_dir, "10", 18000, [rng.randint(-999, 999) for _ in range(50000)])


if __name__ == "__main__":
    main()
