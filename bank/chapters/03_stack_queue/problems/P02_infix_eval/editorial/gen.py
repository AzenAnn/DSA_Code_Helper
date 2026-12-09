import os
import random
import sys


def trunc_div(a: int, b: int) -> int:
    q = abs(a) // abs(b)
    return -q if (a < 0) ^ (b < 0) else q


def gen_expr(depth: int, rng: random.Random) -> tuple[str, int]:
    if depth == 0 or (depth <= 2 and rng.random() < 0.35):
        v = rng.randint(1, 50)
        return str(v), v
    op = rng.choice(["+", "-", "*", "/"])
    le, lv = gen_expr(depth - 1, rng)
    re, rv = gen_expr(depth - 1, rng)
    if op == "/":
        if rv == 0:
            re, rv = str(rng.randint(1, 15)), rng.randint(1, 15)
            re = str(rv)
        val = trunc_div(lv, rv)
    elif op == "*":
        if abs(lv) > 10**6 or abs(rv) > 10**6:
            op = "+"
            val = lv + rv
        else:
            val = lv * rv
    elif op == "+":
        val = lv + rv
    else:
        val = lv - rv

    if abs(val) > 10**14:
        v = rng.randint(1, 50)
        return str(v), v

    sp = " " if rng.random() < 0.7 else ""
    expr = f"({le}{sp}{op}{sp}{re})" if rng.random() < 0.65 else f"({le}){sp}{op}{sp}({re})"
    return expr, val


def write_case(out_dir: str, cid: str, exprs: list[str]) -> None:
    content = f"{len(exprs)}\n" + "\n".join(exprs) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260302)

    # Case 01: basic arithmetic & precedence
    write_case(out_dir, "01", [
        "0",
        "42",
        "3 + 5 * (2 - 8)",
        "(12 + 34) * 5 - 60 / 4",
        "10 + 20 * 30 - 40 / 5",
        "100 / 3 / 2",
    ])

    # Case 02: deep parentheses & left associativity
    write_case(out_dir, "02", [
        "10 - 3 - 2 - 1",
        "100 / 2 / 5 / 2",
        "((((((1 + 2) * 3) - 4) * 5) + 6) / 7)",
        "((1+2)*(3+4))-((5+6)*(7-2))",
        "123456 - 654321 + 530865",
        "2*3*4*5 / (2*3) - 10",
    ])

    # Case 03: negative truncation toward zero & 64-bit values
    write_case(out_dir, "03", [
        "(0 - 7) / 2",
        "7 / (0 - 2)",
        "(0 - 7) / (0 - 2)",
        "(10 - 25) / 4 * 3 + (1 - 10) / 2",
        "100000 * 100000 + 99999 * 100000",
        "1000000000 * 5 - 3000000000 * 2",
        "((0 - 1000000000000) / 3) * 3",
    ])

    # Case 04: random nested expressions (40 lines)
    c4 = []
    for _ in range(40):
        e, _ = gen_expr(rng.randint(2, 5), rng)
        c4.append(e)
    write_case(out_dir, "04", c4)

    # Case 05: long expressions stress test
    c5 = []
    # 1. long alternating chain of + - * /
    terms = [str(rng.randint(1, 100)) for _ in range(400)]
    ops = [rng.choice(["+", "-", "*"]) for _ in range(399)]
    # Keep values small by making * rare
    expr_parts = []
    for i in range(400):
        expr_parts.append(terms[i])
        if i < 399:
            op = "+" if i % 2 == 0 else "-"
            expr_parts.append(op)
    c5.append(" ".join(expr_parts))

    # 2. deeply nested parentheses: (((...1+1...)))
    nested = "(" * 400 + "1000000 + 234567" + ")" * 400
    c5.append(nested)

    # 3. 30 random depth-5 expressions
    for _ in range(30):
        e, _ = gen_expr(5, rng)
        c5.append(e)
    write_case(out_dir, "05", c5)


if __name__ == "__main__":
    main()
