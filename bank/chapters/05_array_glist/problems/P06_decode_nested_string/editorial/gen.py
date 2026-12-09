import os
import random
import string
import sys


def decode_and_depth(s: str) -> tuple[int, str]:
    count_stack: list[int] = []
    str_stack: list[str] = []
    cur: list[str] = []
    num = 0
    depth = 0
    max_depth = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + (ord(ch) - ord("0"))
        elif ch == "[":
            depth += 1
            if depth > max_depth:
                max_depth = depth
            count_stack.append(num)
            str_stack.append("".join(cur))
            cur = []
            num = 0
        elif ch == "]":
            depth -= 1
            k = count_stack.pop()
            prev = str_stack.pop()
            cur = [prev, "".join(cur) * k]
        else:
            cur.append(ch)
    return max_depth, "".join(cur)


def write_case(out_dir: str, cid: str, s: str) -> None:
    _, decoded = decode_and_depth(s)
    assert 1 <= len(s) <= 10000, f"Case {cid} input length {len(s)} out of range"
    assert 1 <= len(decoded) <= 50000, f"Case {cid} decoded length {len(decoded)} out of range"
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{s}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260506)

    # Case 01: sample
    write_case(out_dir, "01", "3[a2[c]]")

    # Case 02: no brackets at all (depth = 0)
    write_case(out_dir, "02", "datastructureandalgorithm")

    # Case 03: sibling brackets (depth = 1)
    write_case(out_dir, "03", "2[abc]3[cd]ef4[g]")

    # Case 04: multi-digit repeat counts
    write_case(out_dir, "04", "12[a]3[10[b]2[cd]]xyz")

    # Case 05: k = 1 nested layers & mixed suffixes
    write_case(out_dir, "05", "1[a1[b1[c1[d]]]]e1[f]")

    # Case 06: asymmetric multi-branch depths (depth = 4 vs depth = 2)
    write_case(out_dir, "06", "a2[b3[c]]4[d2[e2[f2[g]]]]h3[ij]")

    # Case 07: deep nesting (depth = 50)
    s7 = ""
    for i in range(50):
        ch = string.ascii_lowercase[i % 26]
        s7 += f"1[{ch}"
    s7 += "z" + "]" * 50
    write_case(out_dir, "07", s7)

    # Case 08: exponential multiplier short string (5^5 * 2 = 6250, depth = 5)
    write_case(out_dir, "08", "5[5[5[5[5[ab]]]]]")

    # Case 09: complex random multi-layer nesting (depth = 10, decoded ~ 15000-25000)
    def build_expr(depth_left: int, budget: int) -> tuple[str, int]:
        if depth_left == 0 or budget <= 4:
            length = rng.randint(1, min(4, max(1, budget)))
            txt = "".join(rng.choices("abcdefghij", k=length))
            return txt, length
        parts = []
        used = 0
        branches = rng.randint(1, 3)
        for _ in range(branches):
            rem = budget - used
            if rem <= 2:
                break
            if rng.random() < 0.35:
                length = rng.randint(1, min(3, rem))
                parts.append("".join(rng.choices("abcdefghij", k=length)))
                used += length
            else:
                k = rng.randint(2, min(4, max(2, rem // 2)))
                inner_budget = max(1, rem // (k * 2))
                inner_s, inner_len = build_expr(depth_left - 1, inner_budget)
                if used + k * inner_len <= budget:
                    parts.append(f"{k}[{inner_s}]")
                    used += k * inner_len
        if not parts:
            ch = rng.choice("abcdefghij")
            return ch, 1
        return "".join(parts), used

    # Guarantee exact depth 10 spine + random branches
    spine = "2[a2[b2[c2[d2[e2[f2[g2[h2[i2[j]]]]]]]]]]"
    extra, _ = build_expr(6, 15000)
    write_case(out_dir, "09", spine + extra)

    # Case 10: near-limit stress test (decoded length = 49999, multi-digit k & deep nesting)
    # 99 * (500 + 5) = 49995, plus "abcd" -> 49999
    # Inner: 25[2[10[ab]]] -> 25 * 2 * 10 * 2 = 1000? Let's compute precisely:
    # 50 * ( 2[a4[bc3[de]]] ) -> inner: bc + dedede = 8, 4 * 8 = 32, a + 32 = 33, 2 * 33 = 66
    # Better: 49[10[10[10[a]]]2[bc]] -> 1000 + 4 = 1004; 49 * 1004 = 49196
    # Plus 1[2[3[4[5[xyz]]]]] -> 120 * 3 = 360 -> total 49556
    # Plus 443 * "q" -> 443[q] -> total 49999!
    s10 = "49[10[10[10[a]]]2[bc]]1[2[3[4[5[xyz]]]]]443[q]"
    write_case(out_dir, "10", s10)


if __name__ == "__main__":
    main()
