# @ds-problem: 03_stack_queue/P25_luogu_p1760
import sys


def solve_hanoi_moves(n: int) -> str:
    # TODO: 返回 2^n - 1 的精确十进制字符串
    return "0"


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print(solve_hanoi_moves(int(s)))


if __name__ == "__main__":
    main()
