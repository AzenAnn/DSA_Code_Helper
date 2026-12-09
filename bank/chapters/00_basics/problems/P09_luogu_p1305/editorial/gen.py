import os
import random
import string
import sys


def write_case(out_dir: str, cid: str, rows: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(rows)}\n")
        for r in rows:
            f.write(r + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260009)

    # 01: official sample
    write_case(out_dir, "01", ["abc", "bdi", "cj*", "d**", "i**", "j**"])

    # 02: single node
    write_case(out_dir, "02", ["z**"])

    # 03: left-skewed chain of 10
    letters = list(string.ascii_lowercase[:10])
    c03 = [f"{letters[i]}{letters[i+1]}*" if i + 1 < 10 else f"{letters[i]}**" for i in range(10)]
    write_case(out_dir, "03", c03)

    # 04: right-skewed chain of 10
    c04 = [f"{letters[i]}*{letters[i+1]}" if i + 1 < 10 else f"{letters[i]}**" for i in range(10)]
    write_case(out_dir, "04", c04)

    # 05: reversed non-root order
    c05 = ["abc", "g**", "f**", "e**", "d**", "cfg", "bde"]
    write_case(out_dir, "05", c05)

    # 06: root is 'm', scattered letters
    c06 = ["mzx", "zq*", "x*k", "q*a", "kb*", "a**", "b**"]
    write_case(out_dir, "06", c06)

    # 07: complete binary tree n=15
    ls = list(string.ascii_lowercase[:15])
    c07 = []
    for i in range(15):
        l = ls[2 * i + 1] if 2 * i + 1 < 15 else "*"
        r = ls[2 * i + 2] if 2 * i + 2 < 15 else "*"
        c07.append(f"{ls[i]}{l}{r}")
    write_case(out_dir, "07", c07)

    # 08: zig-zag chain n=20
    ls20 = list(string.ascii_lowercase[6:26])
    c08 = []
    for i in range(20):
        if i == 19:
            c08.append(f"{ls20[i]}**")
        elif i % 2 == 0:
            c08.append(f"{ls20[i]}{ls20[i+1]}*")
        else:
            c08.append(f"{ls20[i]}*{ls20[i+1]}")
    write_case(out_dir, "08", c08)

    # 09: 26-node complete tree
    ls26 = list(string.ascii_lowercase)
    c09 = []
    for i in range(26):
        l = ls26[2 * i + 1] if 2 * i + 1 < 26 else "*"
        r = ls26[2 * i + 2] if 2 * i + 2 < 26 else "*"
        c09.append(f"{ls26[i]}{l}{r}")
    write_case(out_dir, "09", c09)

    # 10: 26-node random binary tree, shuffled rows, root='q'
    pool = list(string.ascii_lowercase)
    pool.remove("q")
    rng.shuffle(pool)
    order = ["q"] + pool
    lc_map = {ch: "*" for ch in order}
    rc_map = {ch: "*" for ch in order}
    slots = [("q", 0), ("q", 1)]
    for ch in pool:
        idx = rng.randrange(len(slots))
        parent, side = slots.pop(idx)
        if side == 0:
            lc_map[parent] = ch
        else:
            rc_map[parent] = ch
        slots.append((ch, 0))
        slots.append((ch, 1))
    rows10 = [f"q{lc_map['q']}{rc_map['q']}"]
    rest = [f"{ch}{lc_map[ch]}{rc_map[ch]}" for ch in pool]
    rng.shuffle(rest)
    rows10.extend(rest)
    write_case(out_dir, "10", rows10)


if __name__ == "__main__":
    main()
