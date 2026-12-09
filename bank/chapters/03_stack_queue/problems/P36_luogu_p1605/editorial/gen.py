import os
import sys


def write_case(out_dir: str, cid: str, n: int, m: int, sx: int, sy: int, fx: int, fy: int, obs: list[tuple[int, int]]) -> None:
    with open(os.path.join(out_dir, f"{cid}.in"), "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{n} {m} {len(obs)}\n")
        f.write(f"{sx} {sy} {fx} {fy}\n")
        for x, y in obs:
            f.write(f"{x} {y}\n")


def main() -> None:
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tests", "cases"
    )
    os.makedirs(out_dir, exist_ok=True)

    write_case(out_dir, "01", 2, 2, 1, 1, 2, 2, [(1, 2)])
    write_case(out_dir, "02", 2, 2, 1, 1, 2, 2, [])
    write_case(out_dir, "03", 3, 3, 2, 2, 2, 2, [(1, 1), (3, 3)])
    write_case(out_dir, "04", 3, 3, 1, 1, 3, 3, [(3, 3)])
    write_case(out_dir, "05", 3, 3, 1, 1, 3, 3, [(1, 2), (2, 1)])
    write_case(out_dir, "06", 3, 3, 1, 1, 3, 3, [])
    write_case(out_dir, "07", 4, 4, 1, 1, 4, 4, [(2, 2), (3, 3)])
    write_case(out_dir, "08", 4, 4, 1, 1, 4, 4, [])
    write_case(out_dir, "09", 5, 5, 1, 2, 5, 4, [(2, 3), (3, 2), (4, 4), (3, 4)])
    write_case(out_dir, "10", 5, 5, 1, 1, 5, 5, [])


if __name__ == "__main__":
    main()
