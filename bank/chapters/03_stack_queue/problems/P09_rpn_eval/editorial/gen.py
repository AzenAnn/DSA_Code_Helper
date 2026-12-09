import os
import random
import sys

LIMIT = 10**15


def trunc_div(a: int, b: int) -> int:
    q = abs(a) // abs(b)
    return -q if (a < 0) ^ (b < 0) else q


def gen_random_rpn(num_operands: int, rng: random.Random) -> list[str]:
    tokens: list[str] = []
    st: list[int] = []
    rem_nums = num_operands
    rem_ops = num_operands - 1

    while rem_nums > 0 or rem_ops > 0:
        can_op = len(st) >= 2 and rem_ops > 0
        can_num = rem_nums > 0
        do_op = can_op and (not can_num or rng.random() < 0.5)
        if do_op:
            a, b = st[-2], st[-1]
            cands = []
            if abs(a + b) <= LIMIT:
                cands.append(("+", a + b))
            if abs(a - b) <= LIMIT:
                cands.append(("-", a - b))
            if abs(a * b) <= LIMIT:
                cands.append(("*", a * b))
            if b != 0:
                cands.append(("/", trunc_div(a, b)))
            op, res = rng.choice(cands)
            st.pop()
            st.pop()
            st.append(res)
            tokens.append(op)
            rem_ops -= 1
        else:
            v = rng.randint(-200, 200)
            st.append(v)
            tokens.append(str(v))
            rem_nums -= 1
    return tokens


def write_case(out_dir: str, cid: str, tokens: list[str]) -> None:
    content = f"{len(tokens)}\n" + " ".join(tokens) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260309)

    # Case 01: basic sample
    write_case(out_dir, "01", ["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"])

    # Case 02: single operand (negative)
    write_case(out_dir, "02", ["-9876543210"])

    # Case 03: non-commutative subtraction and division
    write_case(out_dir, "03", [
        "1000", "7", "/", "3", "/", "50", "-", "12", "4", "-", "/", "8", "-"
    ])

    # Case 04: negative division truncating toward zero
    # ((-7 / 2) + (7 / -2) + (-7 / -2) + (-1 / 2) + (1 / -2)) * (-3)
    write_case(out_dir, "04", [
        "-7", "2", "/",
        "7", "-2", "/", "+",
        "-7", "-2", "/", "+",
        "-1", "2", "/", "+",
        "1", "-2", "/", "+",
        "-3", "*"
    ])

    # Case 05: deep nested stack (push 200 numbers then 199 ops alternating + and -)
    c5 = [str(i * (1 if i % 2 == 0 else -1)) for i in range(1, 201)]
    c5.extend(["+" if i % 2 == 0 else "-" for i in range(199)])
    write_case(out_dir, "05", c5)

    # Case 06: 64-bit long long intermediate values (> 2^31 - 1)
    write_case(out_dir, "06", [
        "1000000000", "1000000000", "*",
        "3", "*",
        "-500000000000000000", "+",
        "-7", "/",
        "1234567890123", "+"
    ])

    # Case 07: zeros and negative operands
    write_case(out_dir, "07", [
        "0", "-5", "/",
        "0", "100", "*", "+",
        "-1", "-1", "-", "+",
        "0", "-999", "-", "+"
    ])

    # Case 08: random medium (501 tokens)
    write_case(out_dir, "08", gen_random_rpn(251, rng))

    # Case 09: random large (5001 tokens)
    write_case(out_dir, "09", gen_random_rpn(2501, rng))

    # Case 10: stress test (25001 tokens, < 150 KB)
    write_case(out_dir, "10", gen_random_rpn(12501, rng))


if __name__ == "__main__":
    main()
