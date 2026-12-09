import os
import random
import sys


def write_case(out_dir: str, cid: str, word: str, article: str) -> None:
    path = os.path.join(out_dir, f"{cid}.in")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{word}\n{article}\n")


def random_case(rng: random.Random, s: str) -> str:
    return "".join(c.upper() if rng.randint(0, 1) else c.lower() for c in s)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260003)

    # 01: basic sample
    write_case(out_dir, "01", "To", "to be or not to be is a question")

    # 02: substring trap, no exact match
    write_case(out_dir, "02", "to", "Did the Ottoman Empire lose its power at that time today into onto")

    # 03: leading spaces and multiple consecutive spaces
    write_case(out_dir, "03", "cat", "    dog   CAT   cats  mycat   cAt   ")

    # 04: minimal single-letter word, match only at the very end
    write_case(out_dir, "04", "a", "aa ba ab aaa b a")

    # 05: all spaces article
    write_case(out_dir, "05", "hello", "                    ")

    # 06: prefix/suffix/repeating character traps
    write_case(
        out_dir,
        "06",
        "aba",
        "ababa abaab aaba abaa AbA baaba ABA ababa aBa",
    )

    # 07: mixed cases across whole sentence, match at index 0 and scattered
    words07 = ["Algorithm", "ALGORITHM", "aLgOrItHm", "algorithms", "myAlgorithm", "algo", "algorithm"]
    write_case(out_dir, "07", "AlGoRiThM", "  ".join(words07) + "   ALGORITHm")

    # 08: large stress test with NO exact match (only near-matches), ~180 KB
    target08 = "code"
    near08 = ["coder", "codes", "decode", "coded", "acode", "cod", "codee", "CODEs", "CoDeX", "xCoDe"]
    parts08 = []
    total_len = 0
    while total_len < 180_000:
        w = random_case(rng, rng.choice(near08))
        sep = " " * rng.randint(1, 3)
        parts08.append(w)
        parts08.append(sep)
        total_len += len(w) + len(sep)
    write_case(out_dir, "08", target08, "".join(parts08))

    # 09: large frequent matches with leading spaces, ~180 KB
    target09 = "Data"
    vocab09 = ["data", "DATA", "Data", "dAtA", "datas", "adata", "date", "dat", "structure"]
    parts09 = [" " * 37]
    total_len = 37
    while total_len < 180_000:
        w = rng.choice(vocab09)
        sep = " " * rng.randint(1, 4)
        parts09.append(w)
        parts09.append(sep)
        total_len += len(w) + len(sep)
    write_case(out_dir, "09", target09, "".join(parts09))

    # 10: large stress test ~200 KB where first match appears late
    target10 = "graph"
    distractors10 = ["graphs", "agraph", "graphx", "grap", "raph", "tree", "node", "edge", "bfs", "dfs"]
    parts10 = []
    total_len = 0
    while total_len < 120_000:
        w = random_case(rng, rng.choice(distractors10))
        parts10.append(w)
        parts10.append(" ")
        total_len += len(w) + 1
    while total_len < 200_000:
        if rng.random() < 0.08:
            w = random_case(rng, target10)
        else:
            w = random_case(rng, rng.choice(distractors10))
        sep = " " * rng.randint(1, 2)
        parts10.append(w)
        parts10.append(sep)
        total_len += len(w) + len(sep)
    write_case(out_dir, "10", target10, "".join(parts10))


if __name__ == "__main__":
    main()
