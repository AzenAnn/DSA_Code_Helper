import os
import random
import sys


def write_case(out_dir: str, cid: str, init_s: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n{init_s}\n")
        f.write("\n".join(ops) + "\n")


def rand_str(rng: random.Random, lo: int, hi: int, alphabet: str = "abcABC12") -> str:
    return "".join(rng.choice(alphabet) for _ in range(rng.randint(lo, hi)))


def gen_random_ops(rng: random.Random, init_s: str, q: int, max_len: int = 400) -> list[str]:
    s = init_s
    ops = []
    for _ in range(q):
        choices = [4]
        if len(s) < max_len:
            choices.extend([1, 3])
        if len(s) >= 2:
            choices.append(2)
        op = rng.choice(choices)
        if op == 1:
            t = rand_str(rng, 2, 12)
            s = s + t
            ops.append(f"1 {t}")
        elif op == 2:
            a = rng.randint(0, len(s) - 1)
            b = rng.randint(1, len(s) - a)
            s = s[a : a + b]
            ops.append(f"2 {a} {b}")
        elif op == 3:
            a = rng.randint(0, len(s))
            t = rand_str(rng, 1, 10)
            s = s[:a] + t + s[a:]
            ops.append(f"3 {a} {t}")
        else:
            if len(s) >= 2 and rng.random() < 0.7:
                a = rng.randint(0, len(s) - 1)
                b = rng.randint(1, min(6, len(s) - a))
                t = s[a : a + b]
            else:
                t = rand_str(rng, 2, 6, "xyzXYZ")
            ops.append(f"4 {t}")
    return ops


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260407)

    write_case(out_dir, "01", "ILove", ["1 Luogu", "2 5 5", "3 3 guGugu", "4 gu"])
    write_case(out_dir, "02", "abcdefg", ["4 abc", "4 cde", "4 efg", "4 fg", "4 gh", "4 abcdefgh"])
    write_case(out_dir, "03", "mid", ["3 0 head_", "3 8 _tail", "4 head", "4 tail", "2 5 3"])
    write_case(out_dir, "04", "HelloWorld", ["2 0 10", "2 5 1", "1 !", "3 0 #", "4 #W!"])
    write_case(out_dir, "05", "AbAbabAB", ["4 ab", "4 AB", "4 Ab", "1 abab", "4 abab", "3 2 ab", "4 ab"])
    write_case(out_dir, "06", "Start", gen_random_ops(rng, "Start", 20, 150))
    write_case(out_dir, "07", "ababab", gen_random_ops(rng, "ababab", 30, 200))
    write_case(out_dir, "08", "DSAHelper2026", gen_random_ops(rng, "DSAHelper2026", 60, 300))
    write_case(out_dir, "09", "StringEditor", gen_random_ops(rng, "StringEditor", 85, 350))
    write_case(out_dir, "10", "InitialDocumentContent", gen_random_ops(rng, "InitialDocumentContent", 100, 400))


if __name__ == "__main__":
    main()
