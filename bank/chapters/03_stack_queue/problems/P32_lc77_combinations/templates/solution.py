# @ds-problem: 03_stack_queue/P32_lc77_combinations
import sys


def main() -> None:
    data = sys.stdin.read().split()
    if len(data) < 2:
        return
    n, k = int(data[0]), int(data[1])
    # TODO: 回溯枚举 [1, n] 中所有长度为 k 的递增组合，按字典序输出
    _ = (n, k)


if __name__ == "__main__":
    main()
