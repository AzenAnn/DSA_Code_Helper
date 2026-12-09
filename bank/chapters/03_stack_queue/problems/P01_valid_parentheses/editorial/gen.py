import os
import random
import sys

PAIRS = [("(", ")"), ("[", "]"), ("{", "}")]


def gen_valid(n_pairs: int, rng: random.Random) -> str:
    # Iterative Dyck word generation using a stack to avoid recursion depth limits
    res = []
    st = []
    opened = 0
    for _ in range(2 * n_pairs):
        if opened < n_pairs and (not st or rng.random() < 0.55):
            l, r = rng.choice(PAIRS)
            res.append(l)
            st.append(r)
            opened += 1
        else:
            res.append(st.pop())
    return "".join(res)


def write_case(out_dir: str, cid: str, lines: list[str]) -> None:
    content = f"{len(lines)}\n" + "\n".join(lines) + "\n"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(content)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260301)

    # Case 01: basic
    write_case(out_dir, "01", [
        "()[]{}",
        "([{}])",
        "(]",
        "([)]",
        "((()",
        "{[()()]}",
    ])

    # Case 02: single char, extra left/right, leading right
    write_case(out_dir, "02", [
        "(",
        ")",
        "[",
        "]",
        "{",
        "}",
        ")(",
        "())",
        "(()",
        "[]]",
        "[[]",
        "{{}}",
        "}{",
        "()()()()",
        "(((())))",
    ])

    # Case 03: deep nesting and subtle mismatches
    deep_ok = "(" * 1000 + "[" * 1000 + "{" * 1000 + "}" * 1000 + "]" * 1000 + ")" * 1000
    deep_bad_mid = "(" * 1000 + "[" * 999 + "{" + "}" + "]" * 1000 + ")" * 1000
    deep_bad_end = "(" * 1000 + "[" * 1000 + "]" * 1000 + ")" * 999 + "]"
    deep_extra_left = "(" * 5000 + ")" * 4999
    deep_extra_right = "(" * 4999 + ")" * 5000
    write_case(out_dir, "03", [
        deep_ok,
        deep_bad_mid,
        deep_bad_end,
        deep_extra_left,
        deep_extra_right,
        "([{}])([{}])[({})]{[()]}",
        "([{}])([{}])[({})]{[(])}",
    ])

    # Case 04: random mixed 50 cases
    c4 = []
    for _ in range(50):
        n_pairs = rng.randint(5, 500)
        s = list(gen_valid(n_pairs, rng))
        mode = rng.randint(0, 3)
        if mode == 1:
            # flip one character to mismatch
            idx = rng.randrange(len(s))
            s[idx] = rng.choice("()[]{}")
        elif mode == 2:
            # swap two adjacent differing brackets
            for i in range(len(s) - 1):
                if s[i] != s[i + 1]:
                    s[i], s[i + 1] = s[i + 1], s[i]
                    break
        elif mode == 3:
            # delete one char
            s.pop(rng.randrange(len(s)))
        c4.append("".join(s))
    write_case(out_dir, "04", c4)

    # Case 05: large stress test (total length ~ 400,000)
    big1 = gen_valid(50000, rng)
    big2 = list(gen_valid(50000, rng))
    big2[-1] = ")" if big2[-1] != ")" else "]"
    big3 = "(" * 50000 + ")" * 50000
    big4 = "[" * 49999 + "{}" + "]" * 50000
    write_case(out_dir, "05", [big1, "".join(big2), big3, big4])


if __name__ == "__main__":
    main()
