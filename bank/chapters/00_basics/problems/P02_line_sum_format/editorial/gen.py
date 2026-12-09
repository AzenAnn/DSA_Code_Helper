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

    # 05: large scale 2000 lines, ~60k ints total
    c05 = []
    for i in range(2000):
        if i % 40 == 0:
            c05.append("")
        elif i % 40 == 1:
            c05.append("    ")
        else:
            k = rng.randint(1, 60)
            nums = [rng.randint(-1_000_000_000, 1_000_000_000) for _ in range(k)]
            nums = avoid_halfway_tie(nums)
            sep = "  " if i % 3 == 0 else " "
            prefix = "  " if i % 5 == 0 else ""
            suffix = "   " if i % 7 == 0 else ""
            c05.append(prefix + sep.join(str(v) for v in nums) + suffix)
    write_case(out_dir, "05", c05)


if __name__ == "__main__":
    main()
