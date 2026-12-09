import os
import random
import sys


def write_pool(out_dir: str, cid: str, head_a: int, head_b: int, nodes: list[tuple[int, int]]) -> None:
    lines = [f"{len(nodes)} {head_a} {head_b}"]
    for val, nxt in nodes:
        lines.append(f"{val} {nxt}")
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def build_shuffled_case(
    rng: random.Random,
    a_vals: list[int],
    b_vals: list[int],
    c_vals: list[int],
    extra_vals: list[int] | None = None,
) -> tuple[int, int, list[tuple[int, int]]]:
    extra_vals = extra_vals or []
    total = len(a_vals) + len(b_vals) + len(c_vals) + len(extra_vals)
    ids = list(range(1, total + 1))
    rng.shuffle(ids)
    pos = 0
    a_ids = ids[pos:pos + len(a_vals)]; pos += len(a_vals)
    b_ids = ids[pos:pos + len(b_vals)]; pos += len(b_vals)
    c_ids = ids[pos:pos + len(c_vals)]; pos += len(c_vals)
    e_ids = ids[pos:pos + len(extra_vals)]

    pool = [(0, -1)] * total

    def link_chain(chain_ids: list[int], vals: list[int], tail_next: int) -> int:
        if not chain_ids:
            return tail_next
        for idx, (nid, v) in enumerate(zip(chain_ids, vals)):
            nxt = chain_ids[idx + 1] if idx + 1 < len(chain_ids) else tail_next
            pool[nid - 1] = (v, nxt)
        return chain_ids[0]

    c_head = link_chain(c_ids, c_vals, -1)
    head_a = link_chain(a_ids, a_vals, c_head)
    head_b = link_chain(b_ids, b_vals, c_head)
    for nid, v in zip(e_ids, extra_vals):
        pool[nid - 1] = (v, -1)
    return head_a, head_b, pool


def main() -> None:
    default_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tests", "cases")
    out_dir = sys.argv[1] if len(sys.argv) > 1 else default_dir
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260229)

    # 01: sample 1 (same values before intersection)
    write_pool(out_dir, "01", 1, 3, [
        (4, 2), (1, 6), (5, 4), (6, 5), (1, 6), (8, 7), (4, 8), (5, -1)
    ])

    # 02: disjoint lists
    write_pool(out_dir, "02", 1, 4, [
        (2, 2), (6, 3), (4, -1), (1, 5), (5, -1)
    ])

    # 03: one empty list
    write_pool(out_dir, "03", -1, 1, [(10, 2), (20, 3), (30, -1)])

    # 04: identical head (headA == headB)
    write_pool(out_dir, "04", 2, 2, [(99, -1), (7, 3), (8, 1)])

    # 05: intersect only at the very last node
    ha, hb, pool = build_shuffled_case(rng, [1, 2, 3, 4], [1, 2, 3, 4, 5, 6], [999])
    write_pool(out_dir, "05", ha, hb, pool)

    # 06: list B is a suffix of list A (b_vals empty)
    ha, hb, pool = build_shuffled_case(rng, [10, 20, 30, 40], [], [50, 60, 70])
    write_pool(out_dir, "06", ha, hb, pool)

    # 07: shuffled with garbage nodes & extreme negative/positive values
    ha, hb, pool = build_shuffled_case(
        rng,
        [-1000000000, 0, 1000000000],
        [-1000000000, 0, 1000000000],
        [-999999999, 999999999],
        extra_vals=[42, -42, 0, 123456789],
    )
    write_pool(out_dir, "07", ha, hb, pool)

    # 08: medium unbalanced lengths (n=2000)
    ha, hb, pool = build_shuffled_case(
        rng,
        [rng.randint(-1000, 1000) for _ in range(1800)],
        [rng.randint(-1000, 1000) for _ in range(10)],
        [rng.randint(-1000, 1000) for _ in range(190)],
    )
    write_pool(out_dir, "08", ha, hb, pool)

    # 09: large disjoint (n=12000, ~140KB)
    ha, hb, pool = build_shuffled_case(
        rng,
        [rng.randint(-99999, 99999) for _ in range(6000)],
        [rng.randint(-99999, 99999) for _ in range(6000)],
        [],
    )
    write_pool(out_dir, "09", ha, hb, pool)

    # 10: large intersecting shuffled (n=14000, ~165KB)
    ha, hb, pool = build_shuffled_case(
        rng,
        [rng.randint(-9999, 9999) for _ in range(5000)],
        [rng.randint(-9999, 9999) for _ in range(3000)],
        [rng.randint(-9999, 9999) for _ in range(5500)],
        extra_vals=[rng.randint(-9999, 9999) for _ in range(500)],
    )
    write_pool(out_dir, "10", ha, hb, pool)


if __name__ == "__main__":
    main()
