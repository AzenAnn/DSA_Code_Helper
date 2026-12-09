import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, votes: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(votes)}\n")
        f.write("\n".join(votes) + "\n")


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260139)

    # 01: LC example 1
    write_case(out_dir, "01", ["ABC", "ACB", "ABC", "ACB", "ACB"])

    # 02: LC example 2 (tie -> alphabetical)
    write_case(out_dir, "02", ["WXYZ", "XYZW"])

    # 03: single team & single vote -> m=1, n=1
    write_case(out_dir, "03", ["Z"])

    # 04: single vote with all 26 teams reversed
    write_case(out_dir, "04", [string.ascii_uppercase[::-1]])

    # 05: tied on early positions, decided late
    write_case(out_dir, "05", [
        "ABCD", "ABDC", "BACD", "BADC",
        "ABCD", "BADC", "DCBA", "CDAB", "CDBA",
    ])

    # 06: sparse non-contiguous team letters
    alpha6 = list("ZMQBKXRV")
    c06 = []
    for _ in range(40):
        arr = alpha6[:]
        rng.shuffle(arr)
        c06.append("".join(arr))
    write_case(out_dir, "06", c06)

    # 07: anti-weighted-sum trap:
    # A gets 1 first-place and 100 last-place; B gets 0 first-place and 100 second-place!
    # A must still rank above B because 1 > 0 in rank-1!
    c07 = ["ABCDE"] + ["CBDEA"] * 50 + ["DBCEA"] * 50
    write_case(out_dir, "07", c07)

    # 08: n=2000 random 26 teams
    base26 = list(string.ascii_uppercase)
    c08 = []
    for _ in range(2000):
        arr = base26[:]
        rng.shuffle(arr)
        c08.append("".join(arr))
    write_case(out_dir, "08", c08)

    # 09: n=4000 cyclic shifts (massive ties, broken by slight perturbation + alphabet)
    base20 = string.ascii_uppercase[:20]
    c09 = []
    for i in range(3998):
        shift = i % 20
        c09.append(base20[shift:] + base20[:shift])
    c09.append(base20[::-1])
    c09.append(base20)
    write_case(out_dir, "09", c09)

    # 10: n=5000 full 26 teams (~135 KB)
    c10 = []
    for _ in range(5000):
        arr = base26[:]
        rng.shuffle(arr)
        c10.append("".join(arr))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
