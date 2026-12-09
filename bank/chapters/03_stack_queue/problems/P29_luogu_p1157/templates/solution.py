# @ds-problem: 03_stack_queue/P29_luogu_p1157
import sys


def print_combinations(n: int, r: int) -> None:
    # TODO: 回溯按字典序输出从 1..n 中选 r 个数的全部组合，每个数占 3 场宽（f"{x:3d}"）
    pass


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    print_combinations(int(data[0]), int(data[1]))


if __name__ == "__main__":
    main()
