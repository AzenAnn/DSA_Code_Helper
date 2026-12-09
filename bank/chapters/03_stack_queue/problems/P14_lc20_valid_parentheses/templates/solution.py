# @ds-problem: 03_stack_queue/P14_lc20_valid_parentheses
import sys


def is_valid(s: str) -> bool:
    # TODO: 使用栈判断括号字符串是否有效
    return False


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    sys.stdout.write(("true" if is_valid(s) else "false") + "\n")


if __name__ == "__main__":
    main()
