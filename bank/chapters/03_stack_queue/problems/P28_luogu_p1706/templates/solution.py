# @ds-problem: 03_stack_queue/P28_luogu_p1706
import sys


def print_permutations(n: int) -> None:
    # TODO: 回溯按字典序输出 1..n 的全排列，每个数占 5 场宽（f"{x:5d}"）
    pass


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print_permutations(int(s))


if __name__ == "__main__":
    main()
