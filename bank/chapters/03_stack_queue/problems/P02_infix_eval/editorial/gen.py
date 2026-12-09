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
            rv = rng.randint(1, 15)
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

    # 01: basic arithmetic & precedence
    write_case(out_dir, "01", [
        "0",
        "42",
        "3 + 5 * (2 - 8)",
        "(12 + 34) * 5 - 60 / 4",
        "10 + 20 * 30 - 40 / 5",
        "100 / 3 / 2",
    ])

    # 02: deep parentheses & left associativity
    write_case(out_dir, "02", [
        "10 - 3 - 2 - 1",
        "100 / 2 / 5 / 2",
        "((((((1 + 2) * 3) - 4) * 5) + 6) / 7)",
        "((1+2)*(3+4))-((5+6)*(7-2))",
        "123456 - 654321 + 530865",
        "2*3*4*5 / (2*3) - 10",
    ])

    # 03: negative truncation toward zero & 64-bit values
    write_case(out_dir, "03", [
        "(0 - 7) / 2",
        "7 / (0 - 2)",
        "(0 - 7) / (0 - 2)",
        "(10 - 25) / 4 * 3 + (1 - 10) / 2",
        "100000 * 100000 + 99999 * 100000",
        "1000000000 * 5 - 3000000000 * 2",
        "((0 - 1000000000000) / 3) * 3",
    ])

    # 04: single numbers, zero ops, compact no-space expressions
    write_case(out_dir, "04", [
        "0+0*0",
        "0/(1+2+3)",
        "999999999999",
        "(((0)))",
        "1+2*3-4/2+5*6-7/3",
        "(100-99)*(98-97)*(96-95)",
        "1000-1-2-3-4-5-6-7-8-9-10",
    ])

    # 05: redundant spaces & alternating * / left-associativity traps
    write_case(out_dir, "05", [
        "   100   /   3   *   4   /   2   *   5   ",
        "  (  50  -  20  +  10  -  5  )  *  (  8  /  3  *  3  )  ",
        "1000 / 7 * 7 / 5 * 5 / 3 * 3",
        "1 + 2 - 3 + 4 - 5 + 6 - 7 + 8 - 9 + 10",
        "20 / 3 * 3 + 20 / (3 * 3)",
        "(0 - 100) / 3 * 3 - (0 - 100) / 7 * 7",
    ])

    # 06: random nested expressions (40 lines)
    c6 = []
    for _ in range(40):
        e, _ = gen_expr(rng.randint(2, 5), rng)
        c6.append(e)
    write_case(out_dir, "06", c6)

    # 07: 64-bit arithmetic & negative truncation stress
    c7 = [
        "1000000000 * 1000000000 / 1000000000",
        "(0 - 1000000000) * 1000000000 / 3",
        "(0 - 999999999999999) / 1000000000",
        "(1000000000000 - 2000000000000) / (0 - 7)",
        "123456789 * 987654321 - 987654321 * 123456789",
        "((1000000 * 1000000) - 1) / 999999",
    ]
    for _ in range(24):
        a = rng.randint(10**8, 10**9)
        b = rng.randint(10**8, 10**9)
        c = rng.randint(2, 99)
        c7.append(f"((0 - {a}) * {b}) / {c} + {a} * {b} / (0 - {c})")
    write_case(out_dir, "07", c7)

    # 08: deep parentheses (depth 600) & long +/- chain (length ~1800)
    c8 = []
    c8.append("(" * 600 + "123456789 + 987654321" + ")" * 600)
    c8.append("(" * 500 + "1000000000 - 999999999" + ")" * 500)
    parts8 = []
    for i in range(450):
        parts8.append(str(rng.randint(1, 99)))
        if i < 449:
            parts8.append("+" if i % 3 != 0 else "-")
    c8.append(" ".join(parts8))
    # nested left-heavy chain
    expr_l = "1000000"
    for i in range(1, 200):
        op = "+" if i % 2 == 0 else "-"
        expr_l = f"({expr_l}{op}{i})"
    c8.append(expr_l)
    write_case(out_dir, "08", c8)

    # 09: max T=100 mixed precedence
    c9 = []
    for _ in range(100):
        e, _ = gen_expr(rng.randint(2, 4), rng)
        c9.append(e)
    write_case(out_dir, "09", c9)

    # 10: long expressions stress test
    c10 = []
    expr_parts = []
    for i in range(400):
        expr_parts.append(str(rng.randint(1, 100)))
        if i < 399:
            expr_parts.append("+" if i % 2 == 0 else "-")
    c10.append(" ".join(expr_parts))
    c10.append("(" * 400 + "1000000 + 234567" + ")" * 400)
    for _ in range(40):
        e, _ = gen_expr(5, rng)
        c10.append(e)
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
