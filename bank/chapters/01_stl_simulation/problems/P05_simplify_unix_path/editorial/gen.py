import os
import random
import sys


def write_paths(out_dir: str, cid: str, paths: list[str]) -> None:
    lines = [str(len(paths))] + paths
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def make_random_path(rng: random.Random, segs: int, vocab: list[str]) -> str:
    parts = [""]
    for _ in range(segs):
        r = rng.random()
        if r < 0.12:
            parts.append("")
        elif r < 0.27:
            parts.append(".")
        elif r < 0.50:
            parts.append("..")
        else:
            parts.append(rng.choice(vocab))
    if rng.random() < 0.5:
        parts.append("")
    s = "/".join(parts)
    return s if s.startswith("/") else "/" + s


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tests", "cases")
    os.makedirs(out_dir, exist_ok=True)
    rng = random.Random(20260105)

    # 01: basic sample
    p01 = [
        "/home/",
        "/home//foo/",
        "/home/user/Documents/../Pictures",
        "/../",
        "/.../a/../b/c/../d/./",
    ]
    write_paths(out_dir, "01", p01)

    # 02: root-only and redundant slash boundaries
    p02 = [
        "/",
        "//",
        "///////",
        "/.",
        "/./",
        "/./././.",
        "/..",
        "/../..",
        "/../../../../..",
        "///..///..///.///",
    ]
    write_paths(out_dir, "02", p02)

    # 03: tricky dot directory names
    p03 = [
        "/...",
        "/....",
        "/..a",
        "/a..",
        "/.hidden",
        "/..hidden/./.../../a.b.c/..",
        "/.../..../../../.../",
        "/.a/..b/...c/./../..d",
    ]
    write_paths(out_dir, "03", p03)

    # 04: deep push then full pop back to root (and extra ..)
    dirs = [f"d{i}" for i in range(1, 51)]
    p04 = [
        "/" + "/".join(dirs) + "/" + "/".join([".."] * 50),
        "/" + "/".join(dirs) + "/" + "/".join([".."] * 55),
        "/" + "/".join(dirs) + "/" + "/".join([".."] * 49),
        "/" + "/".join(dirs) + "/" + "/".join([".."] * 25) + "/final/",
    ]
    write_paths(out_dir, "04", p04)

    # 05: mixed digits, underscores, hyphens, case sensitivity
    p05 = [
        "/Var_1/tmp-2/../Log_3/./file.txt/",
        "/A/a/../B_0/c-1/../D_2/./E",
        "/usr/local/bin/../lib/python3.11/./site-packages/../../include",
        "/123/456/../789_0/---/___/..",
    ]
    write_paths(out_dir, "05", p05)

    # 06: alternating dir/.. chains
    p06 = []
    for k in [5, 20, 100]:
        segs = []
        for i in range(k):
            segs.append(f"x{i}")
            segs.append("..")
        p06.append("/" + "/".join(segs))
        p06.append("/" + "/".join(segs) + "/tail")
    write_paths(out_dir, "06", p06)

    # 07: heavy consecutive slashes
    p07 = [
        "////a////b////..////c////",
        "/" * 200 + "alpha" + "/" * 300 + "." + "/" * 150 + "beta" + "/" * 100,
        "/" * 500 + ".." + "/" * 500,
        "//a///b////c/////..//////..///////d////////",
    ]
    write_paths(out_dir, "07", p07)

    # 08: single very long path (~180 KB)
    vocab08 = ["usr", "bin", "lib", "var", "opt", "etc", "tmp", "home", "...", "..cfg", ".env", "data_1"]
    segs08 = []
    cur_len = 0
    while cur_len < 175_000:
        r = rng.random()
        if r < 0.25:
            tok = ".."
        elif r < 0.35:
            tok = "."
        elif r < 0.42:
            tok = ""
        else:
            tok = rng.choice(vocab08)
        segs08.append(tok)
        cur_len += len(tok) + 1
    write_paths(out_dir, "08", ["/" + "/".join(segs08)])

    # 09: many medium paths (T=2000, ~150 KB)
    vocab09 = ["a", "bb", "ccc", "dir1", "dir_2", "...", "..x", ".y", "app-0", "src"]
    p09 = [make_random_path(rng, rng.randint(10, 28), vocab09) for _ in range(2000)]
    write_paths(out_dir, "09", p09)

    # 10: extreme T=5000 stress test (~190 KB)
    vocab10 = ["a", "b", "c", "d", "...", "..z", ".a", "x1", "y_2", "z-3"]
    p10 = []
    for idx in range(5000):
        if idx % 20 == 0:
            p10.append("////..///..///.///")
        elif idx % 20 == 1:
            p10.append("/.../../...././..a/a../")
        else:
            p10.append(make_random_path(rng, rng.randint(4, 14), vocab10))
    write_paths(out_dir, "10", p10)


if __name__ == "__main__":
    main()
