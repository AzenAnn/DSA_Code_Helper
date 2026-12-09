#!/usr/bin/env python3
import os
import random

CASES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, s: str) -> None:
    os.makedirs(CASES_DIR, exist_ok=True)
    path = os.path.join(CASES_DIR, f"{idx:02d}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def main() -> None:
    rng = random.Random(20240315)
    write_case(1, "2*(x+y)/(1-x)@")
    write_case(2, "(25+x)*(a*(a+b+b)@")
    write_case(3, "@")
    write_case(4, "a+b)*(c+d)@")
    write_case(5, "((a+b)*(c-d))@)))(((")
    write_case(6, ")@")
    write_case(7, "((1+2)*(3+(4/(5-6))))+(x*(y+z))@")

    # Case 8: 20KB, premature ')' in the middle
    s8 = "(a+b)" * 2000 + ")" + "(a+b)" * 2000 + "(@"
    write_case(8, s8)

    # Case 9: 80KB deep nesting
    s9 = "(" * 39990 + "x+1" + ")" * 39990 + "@"
    write_case(9, s9)

    # Case 10: ~85KB random valid expression (<= 100000 chars)
    res = []
    depth = 0
    for _ in range(30000):
        r = rng.random()
        if r < 0.45 and depth < 5000:
            res.append("(a+")
            depth += 1
        elif depth > 0 and r < 0.85:
            res.append("1)")
            depth -= 1
        else:
            res.append("x*")
    res.append("1" + ")" * depth + "@")
    write_case(10, "".join(res))


if __name__ == "__main__":
    main()
