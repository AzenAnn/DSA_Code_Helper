# @ds-problem: 03_stack_queue/P26_lc70_climbing_stairs
import sys


def climb_stairs(n: int) -> int:
    # TODO: 计算爬到第 n 阶的不同方法数
    return 0


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print(climb_stairs(int(s)))


if __name__ == "__main__":
    main()
