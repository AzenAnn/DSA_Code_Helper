import os
import random
import sys


def write_case(out_dir: str, cid: str, s: str) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(s + "\n")


def gen_random_nested(rng: random.Random, max_nodes: int, max_depth: int) -> str:
    # Iterative tree construction to avoid recursion issues
    children: dict[int, list[int]] = {0: []}
    vals: dict[int, int] = {}
    depths: dict[int, int] = {0: 1}
    list_ids = [0]
    nid = 1
    while nid < max_nodes:
        parent = rng.choice(list_ids)
        if depths[parent] < max_depth and rng.random() < 0.25:
            children[nid] = []
            depths[nid] = depths[parent] + 1
            children[parent].append(nid)
            list_ids.append(nid)
        else:
            vals[nid] = rng.randint(-1000000, 1000000)
            children[parent].append(nid)
        nid += 1

    # Iterative serialization
    out: list[str] = []
    stack: list[tuple[int, int]] = [(0, 0)]
    while stack:
        u, st = stack.pop()
        if st == 0:
            if u in vals:
                out.append(str(vals[u]))
            else:
                out.append("[")
                stack.append((u, 1))
                ch = children[u]
                for i in range(len(ch) - 1, -1, -1):
                    if i + 1 < len(ch):
                        stack.append((-1, 2))
                    stack.append((ch[i], 0))
        elif st == 1:
            out.append("]")
        else:
            out.append(",")
    return "".join(out)


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260512)

    # 01: sample 1 (single int)
    write_case(out_dir, "01", "324")

    # 02: sample 2 (nested)
    write_case(out_dir, "02", "[123,[456,[789]]]")

    # 03: empty list
    write_case(out_dir, "03", "[]")

    # 04: nested empty lists
    write_case(out_dir, "04", "[[],[[]],[[],[]]]")

    # 05: negatives, zero, extremes
    write_case(out_dir, "05", "[-1000000,0,[1000000,-1,[0,[]]],-42]")

    # 06: asymmetric multi-branch
    write_case(out_dir, "06", "[1,[2,3],[4,[5,[6,7]],[]],[8],9]")

    # 07: medium random nested (~300 nodes)
    write_case(out_dir, "07", gen_random_nested(rng, 300, 12))

    # 08: deep linear nesting (depth 2000)
    parts = ["["] * 2000 + ["123,-456"] + ["]"] * 2000
    write_case(out_dir, "08", "".join(parts))

    # 09: very wide flat list (5000 ints, ~45KB in, ~60KB out)
    nums = [str(rng.randint(-1000000, 1000000)) for _ in range(5000)]
    write_case(out_dir, "09", "[" + ",".join(nums) + "]")

    # 10: full scale complex nested (~4000 nodes, |s| ~ 30KB, out ~ 75KB)
    write_case(out_dir, "10", gen_random_nested(rng, 4000, 25))


if __name__ == "__main__":
    main()
