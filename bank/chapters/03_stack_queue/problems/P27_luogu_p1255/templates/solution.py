# @ds-problem: 03_stack_queue/P27_luogu_p1255
import sys


def count_stairs_big(n: int) -> str:
    # TODO: 计算走到第 n 阶的走法总数并返回精确字符串
    return "0"


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print(count_stairs_big(int(s)))


if __name__ == "__main__":
    main()
