#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, expr: str) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(expr + "\n")


def main() -> None:
    rng = random.Random(20240318)
    write_case(1, "1 + 1")
    write_case(2, "(1+(4+5+2)-3)+(6+8)")
    write_case(3, " 2-1 + 2 ")
    write_case(4, "-(3 + (4 + 5))")
    write_case(5, "1 - (-(-2 + 5) - ( - 10 + 3 ))")
    write_case(6, "   2147483647 - 1000000000 - (500000000 - 123456789)   ")
    write_case(7, "-((12 - 34) + (56 - (78 - 90))) - (-100 + 200 - (300 - 400))")

    # Case 8: deep alternating unary minus + parentheses (~30KB)
    depth8 = 6000
    s8 = "-(" * depth8 + "12345 - 6789" + ")" * depth8
    write_case(8, s8)

    # Case 9: long chain of +/- multi-digit numbers (~100KB)
    parts9 = [str(rng.randint(1, 50000))]
    for _ in range(14000):
        op = rng.choice([" + ", " - "])
        parts9.append(op + str(rng.randint(0, 50000)))
    write_case(9, "".join(parts9))

    # Case 10: ~110KB nested groups with unary minus and spaces (no consecutive ops)
    tokens = []
    open_cnt = 0
    expect_operand = True
    while len(tokens) < 28000:
        if expect_operand:
            can_unary = (not tokens) or tokens[-1].endswith("(")
            r = rng.random()
            if r < 0.18 and open_cnt < 200:
                if can_unary and rng.random() < 0.5:
                    tokens.append("-(")
                else:
                    tokens.append("(")
                open_cnt += 1
            else:
                if can_unary and rng.random() < 0.15:
                    tokens.append("-" + str(rng.randint(0, 9999)))
                else:
                    tokens.append(str(rng.randint(0, 9999)))
                expect_operand = False
        else:
            r = rng.random()
            if open_cnt > 0 and r < 0.25:
                tokens.append(")")
                open_cnt -= 1
            else:
                tokens.append(rng.choice(["+", "-", " + ", " - "]))
                expect_operand = True
    if expect_operand:
        tokens.append("42")
    while open_cnt > 0:
        tokens.append(")")
        open_cnt -= 1
    write_case(10, "".join(tokens))


if __name__ == "__main__":
    main()
