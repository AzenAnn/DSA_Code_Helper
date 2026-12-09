import os
import random
import sys

PAIRS = [("(", ")"), ("[", "]"), ("{", "}")]


def gen_valid(n_pairs: int, rng: random.Random) -> str:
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

    # 01: basic
    write_case(out_dir, "01", [
        "()[]{}",
        "([{}])",
        "(]",
        "([)]",
        "((()",
        "{[()()]}",
    ])

    # 02: single char, extra left/right, leading right
    write_case(out_dir, "02", [
        "(", ")", "[", "]", "{", "}",
        ")(", "())", "(()", "[]]", "[[]", "{{}}", "}{",
        "()()()()", "(((())))",
    ])

    # 03: deep nesting and subtle mismatches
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

    # 04: all-open, all-close, wrong-order crosses (detects naive counter-only bug!)
    write_case(out_dir, "04", [
        "(" * 200,
        ")" * 200,
        "([)]" * 50,
        "{[}]" * 50,
        "(()]" + "[]" * 10,
        "({)}" + "()" * 10,
        "(([]{}))" * 20,
        "(([]{})" + ")",
        "([{()}])",
        "([{())}])",
    ])

    # 05: alternating valid & single-swap invalid (T=30)
    c5 = []
    for i in range(30):
        s = list(gen_valid(rng.randint(20, 200), rng))
        if i % 2 == 1:
            pos = rng.randrange(len(s) - 1)
            if s[pos] != s[pos + 1]:
                s[pos], s[pos + 1] = s[pos + 1], s[pos]
            else:
                s[pos] = ")" if s[pos] != ")" else "("
        c5.append("".join(s))
    write_case(out_dir, "05", c5)

    # 06: random mixed 50 cases
    c6 = []
    for _ in range(50):
        n_pairs = rng.randint(5, 500)
        s = list(gen_valid(n_pairs, rng))
        mode = rng.randint(0, 3)
        if mode == 1:
            idx = rng.randrange(len(s))
            s[idx] = rng.choice("()[]{}")
        elif mode == 2:
            for i in range(len(s) - 1):
                if s[i] != s[i + 1]:
                    s[i], s[i + 1] = s[i + 1], s[i]
                    break
        elif mode == 3:
            s.pop(rng.randrange(len(s)))
        c6.append("".join(s))
    write_case(out_dir, "06", c6)

    # 07: max T=100 boundary
    c7 = []
    for i in range(100):
        s = list(gen_valid(rng.randint(10, 300), rng))
        if i % 3 == 0:
            s.append(rng.choice("([{"))
        elif i % 3 == 1:
            s.insert(0, rng.choice(")]}"))
        c7.append("".join(s))
    write_case(out_dir, "07", c7)

    # 08: long valid + mid-corrupted (sum ~ 100KB)
    v8a = gen_valid(25000, rng)
    v8b = list(gen_valid(25000, rng))
    mid = len(v8b) // 2
    v8b[mid] = "}" if v8b[mid] != "}" else "]"
    write_case(out_dir, "08", [v8a, "".join(v8b)])

    # 09: max single string length 100000 x 2 (deep stack, ~200KB)
    s9a = "(" * 50000 + ")" * 50000
    s9b = "[" * 49999 + "{}" + "]" * 49999  # valid 100000
    write_case(out_dir, "09", [s9a, s9b])

    # 10: large stress test (4 strings, total ~220KB)
    big1 = gen_valid(27500, rng)
    big2 = list(gen_valid(27500, rng))
    big2[-1] = ")" if big2[-1] != ")" else "]"
    big3 = "(" * 27500 + ")" * 27500
    big4 = "[" * 27499 + "{}" + "]" * 27500
    write_case(out_dir, "10", [big1, "".join(big2), big3, big4])


if __name__ == "__main__":
    main()
