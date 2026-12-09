import os
import random
import sys


def gen_random_nested(rng: random.Random, target_ints: int, max_depth: int, empty_prob: float) -> str:
    # Build iteratively using an explicit node list to avoid recursion issues
    # Each list node holds a list of items (either int or child list id)
    nodes = [[]]
    depth = [0]
    active = [0]
    int_cnt = 0
    while int_cnt < target_ints:
        u = rng.choice(active)
        r = rng.random()
        if r < empty_prob and len(nodes) < target_ints // 2 + 50:
            cid = len(nodes)
            nodes.append([])
            depth.append(depth[u] + 1)
            nodes[u].append(("L", cid))
        elif r < empty_prob + 0.20 and depth[u] < max_depth and len(nodes) < target_ints // 2 + 100:
            cid = len(nodes)
            nodes.append([])
            depth.append(depth[u] + 1)
            nodes[u].append(("L", cid))
            active.append(cid)
        else:
            val = rng.randint(-1000000, 1000000)
            nodes[u].append(("I", val))
            int_cnt += 1

    # Serialize iteratively
    out = []
    stk = [("L", 0, 0)]
    while stk:
        kind, nid, idx = stk.pop()
        if idx == 0:
            out.append("[")
        arr = nodes[nid]
        if idx < len(arr):
            if idx > 0:
                out.append(",")
            stk.append(("L", nid, idx + 1))
            tk, tv = arr[idx]
            if tk == "I":
                out.append(str(tv))
            else:
                stk.append(("L", tv, 0))
        else:
            out.append("]")
    return "".join(out)


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260513)

    c06 = "[" * 500 + "42,-7,0" + "]" * 500
    parts07 = []
    for i in range(400):
        if i % 3 == 0:
            parts07.append("[[],[]]")
        elif i % 3 == 1:
            parts07.append(f"[{rng.randint(-999, 999)},[]]")
        else:
            parts07.append(str(rng.randint(-9999, 9999)))
    c07 = "[" + ",".join(parts07) + "]"
    c08 = "[" + ",".join(str(rng.randint(-100000, 100000)) for _ in range(5000)) + "]"
    c09 = gen_random_nested(rng, 8000, 12, 0.12)
    c10 = gen_random_nested(rng, 18000, 20, 0.15)

    cases = [
        ("01", "[[1,1],2,[1,1]]\n"),
        ("02", "[1,[4,[6]]]\n"),
        ("03", "[[],[[]],[]]\n"),
        ("04", "[-100,0,[5,-42,[1000000,-1000000]],[-1]]\n"),
        ("05", "[7]\n"),
        ("06", c06 + "\n"),
        ("07", c07 + "\n"),
        ("08", c08 + "\n"),
        ("09", c09 + "\n"),
        ("10", c10 + "\n"),
    ]
    for cid, content in cases:
        with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
            f.write(content)


if __name__ == "__main__":
    main()
