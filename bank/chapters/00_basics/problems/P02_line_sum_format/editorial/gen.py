import os
import random
import sys


def write_case(out_dir: str, cid: str, lines: list[str]) -> None:
    content = str(len(lines)) + "\n" + "\n".join(lines) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def avoid_halfway_tie(nums: list[int]) -> list[int]:
    """Ensure 200 * sum is not an odd multiple of cnt (avoid exact .xx5 rounding ties)."""
    cnt = len(nums)
    if cnt == 0:
        return nums
    s = sum(nums)
    if (200 * abs(s)) % cnt == 0 and ((200 * abs(s)) // cnt) % 2 == 1:
        nums[-1] += 1
    return nums


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260002)

    # 01: basic with extra spaces
    write_case(out_dir, "01", [
        "10 20 30",
        "   -5   15    20   ",
        "1 2 3 4 5 6 7",
        "42",
        "100   200   300   400",
    ])

    # 02: empty lines & whitespace-only lines
    write_case(out_dir, "02", [
        "",
        "     ",
        "1 2 4",
        "",
        "   \t  ",
        "-10 -20 -31",
        "",
    ])

    # 03: negatives, zero sum, single element, repeating decimals
    write_case(out_dir, "03", [
        "-1 -2 -4",
        "5 -5",
        "0 0 0 0",
        "-999",
        "1 1 2",
        "-100 33 34",
        "10 10 11",
    ])

    # 04: large integers exceeding 32-bit int sum
    write_case(out_dir, "04", [
        "1000000000 1000000000 1000000000",
        "-1000000000 -1000000000 -999999999 -1000000000",
        "999999999 999999998 999999997 999999996 999999995",
        "1000000000 -1000000000 1000000000 -1000000000",
        " ".join(["1000000000"] * 100),
    ])

    # 05: single line, all zeros, negative zero traps, 1-element extremes
    write_case(out_dir, "05", [
        "0",
        "-1000000000",
        "1000000000",
        "-1 1",
        "-1000000000 1000000000",
        "  0   0   0  ",
        "-1 -1 -1",
        "1 2 2",
    ])

    # 06: very long single line (5000 ints) + empty lines around
    nums06 = avoid_halfway_tie([rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(5000)])
    write_case(out_dir, "06", [
        "",
        " ".join(str(x) for x in nums06),
        "   ",
    ])

    # 07: dense empty / whitespace lines interspersed (anti cin >> ws)
    c07 = []
    for i in range(200):
        if i % 3 == 0:
            c07.append("")
        elif i % 3 == 1:
            c07.append(" " * ((i % 7) + 1) + ("\t" if i % 2 == 0 else ""))
        else:
            nums = avoid_halfway_tie([rng.randint(-5000, 5000) for _ in range(rng.randint(1, 8))])
            c07.append("  " + "   ".join(str(x) for x in nums) + "  ")
    write_case(out_dir, "07", c07)

    # 08: cancellation & large sum precision (500 lines)
    c08 = []
    for i in range(500):
        if i % 5 == 0:
            half = [rng.randint(500_000_000, 1_000_000_000) for _ in range(6)]
            nums = half + [-x for x in half]
            rng.shuffle(nums)
        else:
            k = rng.randint(3, 15)
            nums = avoid_halfway_tie([rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(k)])
        c08.append(" ".join(str(x) for x in nums))
    write_case(out_dir, "08", c08)

    # 09: mixed format random stress (1200 lines)
    c09 = []
    for i in range(1200):
        if i % 25 == 0:
            c09.append("")
        elif i % 25 == 1:
            c09.append("   \t   ")
        else:
            k = rng.randint(1, 20)
            nums = avoid_halfway_tie([rng.randint(-100_000, 100_000) for _ in range(k)])
            sep = "  " if i % 4 == 0 else " "
            c09.append((" " if i % 3 == 0 else "") + sep.join(str(x) for x in nums))
    write_case(out_dir, "09", c09)

    # 10: large scale 2000 lines (~16000 ints, compact <= 200KB)
    c10 = []
    for i in range(2000):
        if i % 40 == 0:
            c10.append("")
        elif i % 40 == 1:
            c10.append("    ")
        else:
            k = rng.randint(1, 15)
            nums = avoid_halfway_tie([rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(k)])
            sep = "  " if i % 5 == 0 else " "
            prefix = "  " if i % 7 == 0 else ""
            suffix = "  " if i % 11 == 0 else ""
            c10.append(prefix + sep.join(str(v) for v in nums) + suffix)
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
