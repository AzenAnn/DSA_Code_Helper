# @ds-problem: 03_stack_queue/P24_lcci_08_06_hanota_lcci
import sys


def hanoi(n: int, src: str, aux: str, dst: str, out: list) -> None:
    # TODO: 将每一步 "disk k: X -> Y" 追加到 out 列表
    pass


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    n = int(s)
    out = [str((1 << n) - 1)]
    hanoi(n, "A", "B", "C", out)
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
