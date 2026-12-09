# @ds-problem: 03_stack_queue/P21_luogu_p1044
import sys


def count_stack_sequences(n: int) -> int:
    # TODO: 计算 n 个元素的合法出栈序列总数（第 n 个卡特兰数）
    return 0


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    print(count_stack_sequences(int(s)))


if __name__ == "__main__":
    main()
