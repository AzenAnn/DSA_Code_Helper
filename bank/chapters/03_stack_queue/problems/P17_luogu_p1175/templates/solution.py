# @ds-problem: 03_stack_queue/P17_luogu_p1175
import sys


def main() -> None:
    expr = sys.stdin.read().strip()
    if not expr:
        return
    # TODO: 1. 中缀转后缀（注意 ^ 右结合）
    # TODO: 2. 逐步计算后缀表达式并输出每一步序列
    _ = expr


if __name__ == "__main__":
    main()
