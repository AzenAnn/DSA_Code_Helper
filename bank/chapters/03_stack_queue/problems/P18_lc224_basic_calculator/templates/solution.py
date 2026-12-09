# @ds-problem: 03_stack_queue/P18_lc224_basic_calculator
import sys


def calculate(s: str) -> int:
    # TODO: 直接计算含加减、括号、空格与一元负号的中缀表达式
    return 0


def main() -> None:
    s = sys.stdin.readline()
    if not s:
        return
    sys.stdout.write(f"{calculate(s)}\n")


if __name__ == "__main__":
    main()
