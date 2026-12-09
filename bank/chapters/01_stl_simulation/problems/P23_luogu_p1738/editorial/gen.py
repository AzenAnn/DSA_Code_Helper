import os
import random
import sys


def write_case(out_dir: str, cid: str, paths: list[str]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(paths)}\n")
        for p in paths:
            f.write(p + "\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260123)

    # 01
    write_case(out_dir, "01", ["/a", "/a/b", "/a/b/c"])

    # 02
    write_case(out_dir, "02", ["/a/b", "/a/c", "/a/d/e", "/a/b/f"])

    # 03: duplicate paths and existing ancestors
    write_case(out_dir, "03", [
        "/home/user/docs",
        "/home",
        "/home/user",
        "/home/user/docs",
        "/home/user/docs/report",
        "/home/user/docs",
    ])

    # 04: same subfolder names under different parents
    write_case(out_dir, "04", [
        "/a/x/y",
        "/b/x/y",
        "/a/b/x",
        "/x/a/y",
        "/a/x/z",
        "/b/x/y",
        "/c/x/y/z",
    ])

    # 05: single very deep path (depth 49 -> length 98)
    deep = "".join(f"/{chr(ord('a') + (i % 26))}" for i in range(49))
    write_case(out_dir, "05", [deep, deep[:20], deep + "/z"])

    # 06: digits and multi-char names, prefix trap (/ab vs /a/b)
    write_case(out_dir, "06", [
        "/a/b",
        "/ab",
        "/a/b1",
        "/a/b/1",
        "/dir01/sub02/file03",
        "/dir01/sub020/file03",
        "/0/00/000",
        "/0/00",
    ])

    # 07: disjoint and branched mix
    c07 = []
    for i in range(30):
        c07.append(f"/root{i}/sub{i % 5}/leaf{i % 3}")
    for i in range(15):
        c07.append(f"/root{i}/sub{i % 5}")
    write_case(out_dir, "07", c07)

    # 08: medium tree n=300
    c08 = []
    vocab = [f"d{i}" for i in range(8)]
    for _ in range(300):
        depth = rng.randint(1, 10)
        segs = [rng.choice(vocab) for _ in range(depth)]
        c08.append("/" + "/".join(segs))
    write_case(out_dir, "08", c08)

    # 09: high shared prefix & alternating depth n=700
    c09 = []
    prefixes = [
        "/usr/local/bin",
        "/usr/local/share/doc",
        "/var/log/app/2026",
        "/opt/dsa/bank/chapters",
    ]
    names = ["a", "b", "c", "src", "inc", "test", "v1", "v2", "tmp", "out"]
    for i in range(700):
        if i % 4 == 0:
            base = rng.choice(prefixes)
            extra = [rng.choice(names) for _ in range(rng.randint(1, 6))]
            c09.append(base + "/" + "/".join(extra))
        else:
            depth = rng.randint(2, 12)
            c09.append("/" + "/".join(rng.choice(names) for _ in range(depth)))
    write_case(out_dir, "09", c09)

    # 10: large n=1000, path length up to ~95 (<= 100 KB total)
    c10 = []
    pool = [f"n{i}" for i in range(25)]
    for i in range(1000):
        segs = []
        total_len = 0
        target_depth = rng.randint(5, 25)
        for _ in range(target_depth):
            seg = rng.choice(pool) if rng.random() < 0.7 else f"u{rng.randint(0, 999)}"
            if total_len + 1 + len(seg) > 95:
                break
            segs.append(seg)
            total_len += 1 + len(seg)
        c10.append("/" + "/".join(segs))
    write_case(out_dir, "10", c10)


if __name__ == "__main__":
    main()
