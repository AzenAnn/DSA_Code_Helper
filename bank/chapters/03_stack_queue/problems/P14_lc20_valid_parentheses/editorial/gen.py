#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
PAIRS = [("(", ")"), ("[", "]"), ("{", "}")]


def write_case(idx: int, s: str) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def gen_valid(rng: random.Random, pairs_count: int) -> str:
    res = []
    st = []
    opens_left = pairs_count
    while opens_left > 0 or st:
        if opens_left > 0 and (not st or rng.random() < 0.55):
            op, cl = rng.choice(PAIRS)
            res.append(op)
            st.append(cl)
            opens_left -= 1
        else:
            res.append(st.pop())
    return "".join(res)


def main() -> None:
    rng = random.Random(20240314)
    write_case(1, "()[]{}")
    write_case(2, "([)]")
    write_case(3, "]")
    write_case(4, "{[()()]()}[{}]")
    write_case(5, "((([[{{")
    write_case(6, "(()[]{}))([])")
    write_case(7, gen_valid(rng, 1000))

    # Case 8: deep nesting |s| = 50000
    left8 = [PAIRS[i % 3][0] for i in range(25000)]
    right8 = [PAIRS[i % 3][1] for i in range(24999, -1, -1)]
    write_case(8, "".join(left8) + "".join(right8))

    # Case 9: |s| = 100000 valid except last char mutated
    s9 = list(gen_valid(rng, 50000))
    s9[-1] = ")" if s9[-1] != ")" else "]"
    write_case(9, "".join(s9))

    # Case 10: |s| = 100000 random valid
    write_case(10, gen_valid(rng, 50000))


if __name__ == "__main__":
    main()
