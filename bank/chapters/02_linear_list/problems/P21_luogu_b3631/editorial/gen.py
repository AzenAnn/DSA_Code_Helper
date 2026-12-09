import os
import random
import sys


def write_case(out_dir: str, cid: str, ops: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(ops)}\n")
        f.write("\n".join(ops) + "\n")


def gen_random_ops(rng: random.Random, total_ops: int, max_val: int) -> list[str]:
    nxt = {1: 0}
    present = [1]
    idx_map = {1: 0}
    used = {1}
    ops = []

    def alloc_y() -> int:
        while True:
            y = rng.randint(2, max_val)
            if y not in used:
                used.add(y)
                return y

    def add_node(y: int) -> None:
        idx_map[y] = len(present)
        present.append(y)

    def remove_node(d: int) -> None:
        pos = idx_map.pop(d)
        last = present.pop()
        if pos < len(present):
            present[pos] = last
            idx_map[last] = pos

    for _ in range(total_ops):
        r = rng.random()
        if len(present) == 1 or r < 0.45:
            x = rng.choice(present)
            y = alloc_y()
            nxt[y] = nxt[x]
            nxt[x] = y
            add_node(y)
            ops.append(f"1 {x} {y}")
        elif r < 0.78:
            x = rng.choice(present)
            ops.append(f"2 {x}")
        else:
            x = rng.choice(present)
            if nxt[x] != 0:
                d = nxt[x]
                nxt[x] = nxt[d]
                del nxt[d]
                remove_node(d)
                ops.append(f"3 {x}")
            else:
                ops.append(f"2 {x}")
    return ops


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260221)

    # 01: 洛谷 B3631 经典样例
    write_case(
        out_dir,
        "01",
        ["1 1 99", "1 99 50", "1 99 75", "2 99", "3 75", "2 1"],
    )

    # 02: 初始仅元素 1 直接查询尾后继 0 与删空后查询 0
    write_case(out_dir, "02", ["2 1", "1 1 2", "2 1", "2 2", "3 1", "2 1"])

    # 03: 头插法反复在 1 后插入并逐个验证链序
    ops03 = []
    for y in range(2, 12):
        ops03.append(f"1 1 {y}")
    cur = 1
    for _ in range(11):
        ops03.append(f"2 {cur}")
        cur = 11 if cur == 1 else (cur - 1 if cur > 2 else 2)
    write_case(out_dir, "03", ops03)

    # 04: 尾插法链式构建 + 从头逐个删除后继直到仅剩 1
    ops04 = []
    prev = 1
    for y in [10, 20, 30, 40, 50]:
        ops04.append(f"1 {prev} {y}")
        prev = y
    for _ in range(5):
        ops04.append("2 1")
        ops04.append("3 1")
    ops04.append("2 1")
    write_case(out_dir, "04", ops04)

    # 05: 最大值边界 y = 1000000 与删除尾节点测试
    write_case(
        out_dir,
        "05",
        [
            "1 1 1000000",
            "1 1 999999",
            "2 1",
            "2 999999",
            "2 1000000",
            "3 999999",
            "2 999999",
            "3 1",
            "2 1",
        ],
    )

    # 06: 链中部反复插删与后继跳接检查
    ops06 = ["1 1 2", "1 2 3", "1 3 4", "1 4 5"]
    ops06 += ["3 2", "2 2", "1 2 6", "2 2", "2 6", "3 1", "2 1", "3 4", "2 4", "2 6"]
    write_case(out_dir, "06", ops06)

    # 07: 中等规模随机混合操作（q=1000）
    write_case(out_dir, "07", gen_random_ops(rng, 1000, 10000))

    # 08: 长链表反复在末尾插删查询（q=5000，卡 O(n) 暴力寻址）
    ops08 = []
    tail = 1
    for k in range(2, 2502):
        ops08.append(f"1 {tail} {k}")
        tail = k
    for k in range(2500, 1250, -1):
        ops08.append(f"2 {k}")
        ops08.append(f"3 {k}")
    write_case(out_dir, "08", ops08)

    # 09: 较大规模全值域 10^6 随机混合（q=8000）
    write_case(out_dir, "09", gen_random_ops(rng, 8000, 1000000))

    # 10: 极限规模全值域性能压测（q=12000，~155 KB）
    write_case(out_dir, "10", gen_random_ops(rng, 12000, 1000000))


if __name__ == "__main__":
    main()
