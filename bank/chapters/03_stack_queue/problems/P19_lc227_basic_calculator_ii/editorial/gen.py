import os
import random
import sys


def write_case(out_dir: str, cid: str, expr: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(expr + "\n")


def gen_random_expr(rng: random.Random, num_terms: int, max_term_len: int, add_spaces: bool) -> str:
    parts = []
    for t in range(num_terms):
        if t > 0:
            op = rng.choice(["+", "-"])
            parts.append(f" {op} " if add_spaces and rng.random() < 0.35 else op)
        cur = rng.randint(1, 500)
        term_str = [str(cur)]
        k = rng.randint(1, max_term_len)
        for _ in range(k - 1):
            if abs(cur) < 50000 and rng.random() < 0.55:
                v = rng.randint(1, 30)
                cur *= v
                op = "*"
            else:
                v = rng.randint(1, 25)
                cur = int(cur / v)
                op = "/"
            sp = " " if (add_spaces and rng.random() < 0.3) else ""
            term_str.append(f"{sp}{op}{sp}{v}")
        parts.append("".join(term_str))
    return "".join(parts)


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260319)

    write_case(out_dir, "01", " 3+5 / 2 ")
    write_case(out_dir, "02", "3+2*2")
    write_case(out_dir, "03", "    2147483647    ")
    write_case(out_dir, "04", "14-3/2-7/2*3-100/3/3")
    write_case(out_dir, "05", "0 + 0 * 99999 - 0 / 7 + 123 * 0 * 456")
    write_case(out_dir, "06", " 1000 - 999 / 2 * 3 + 45 / 4 / 2 * 10 - 17 / 5 ")
    write_case(out_dir, "07", "100000 * 20000 - 1999999999 + 123456789 / 3 * 2 - 87654321")
    write_case(out_dir, "08", gen_random_expr(rng, 450, 4, True))
    # Case 09: long alternating expression ~80 KB
    chunks = []
    for i in range(1, 8001):
        if i % 4 == 1:
            chunks.append(f"{(i % 97) + 1}*{(i % 13) + 1}")
        elif i % 4 == 2:
            chunks.append(f"{(i % 89) + 50}/{(i % 7) + 2}")
        elif i % 4 == 3:
            chunks.append(f"{(i % 1000) + 1}")
        else:
            chunks.append(f"{(i % 500) + 10}/3*2")
    ops = ["+", "-"]
    expr09 = chunks[0] + "".join(ops[i % 2] + chunks[i] for i in range(1, len(chunks)))
    write_case(out_dir, "09", expr09)
    # Case 10: large random ~175 KB
    write_case(out_dir, "10", gen_random_expr(rng, 16000, 4, False))


if __name__ == "__main__":
    main()
