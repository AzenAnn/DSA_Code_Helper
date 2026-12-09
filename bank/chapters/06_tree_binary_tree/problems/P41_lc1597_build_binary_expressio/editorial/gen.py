#!/usr/bin/env python3
import os
import random

CASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")


def write_case(idx: int, s: str) -> None:
    os.makedirs(CASE_DIR, exist_ok=True)
    with open(os.path.join(CASE_DIR, f"{idx:02d}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def gen_random_expr(rng: random.Random, target_ops: int, paren_prob: float = 0.25) -> str:
    ops_all = "+-*/"
    # Build random expression iteratively using a work stack of tokens
    # Represent a balanced-ish random binary tree of `target_ops` internal nodes
    # Start with a list of fragments and merge random adjacent pairs
    # Simpler & faster O(n): generate flat tokens with balanced random parentheses
    out = []
    open_cnt = 0
    for i in range(target_ops + 1):
        # possibly open parentheses
        while open_cnt < 15 and rng.random() < paren_prob * 0.6:
            out.append("(")
            open_cnt += 1
        out.append(str(rng.randint(0, 9)))
        # possibly close parentheses
        while open_cnt > 0 and rng.random() < 0.45:
            out.append(")")
            open_cnt -= 1
        if i < target_ops:
            out.append(rng.choice(ops_all))
    while open_cnt > 0:
        out.append(")")
        open_cnt -= 1
    return "".join(out)


def gen_balanced_expr(rng: random.Random, depth: int) -> str:
    ops_all = "+-*/"
    if depth == 0:
        return str(rng.randint(0, 9))
    left = gen_balanced_expr(rng, depth - 1)
    right = gen_balanced_expr(rng, depth - 1)
    op = rng.choice(ops_all)
    if rng.random() < 0.5:
        return f"({left}{op}{right})"
    return f"{left}{op}{right}"


def main() -> None:
    rng = random.Random(20260641)

    # 01, 02: samples
    write_case(1, "3*4-2*5")
    write_case(2, "2-3/(5*2)+1")

    # 03: single digit with redundant parens
    write_case(3, "(((((7)))))")

    # 04: left-associativity test for - and /
    write_case(4, "9-8-7-6/5/4/3+2-1*0/9-8")

    # 05: alternating precedence without parens
    ops5 = []
    for i in range(200):
        ops5.append(str(i % 10))
        if i < 199:
            ops5.append("+-*/"[i % 4])
    write_case(5, "".join(ops5))

    # 06: deeply nested parentheses (depth 2000)
    parts = ["(" * 2000, "1+2*3", ")" * 2000, "-", "(" * 1500, "4/5+6", ")" * 1500]
    write_case(6, "".join(parts))

    # 07: long left-associative chain (5000 operands)
    s7 = []
    for i in range(5000):
        s7.append(str(rng.randint(0, 9)))
        if i < 4999:
            s7.append(rng.choice("+-"))
    write_case(7, "".join(s7))

    # 08: balanced expression tree depth 11 (2048 leaves -> ~6000-10000 chars)
    write_case(8, gen_balanced_expr(rng, 11))

    # 09: medium-large random expression (~25000 chars)
    write_case(9, gen_random_expr(rng, 10000, paren_prob=0.35))

    # 10: large random expression (~48000 chars)
    write_case(10, gen_random_expr(rng, 20000, paren_prob=0.30))


if __name__ == "__main__":
    main()
