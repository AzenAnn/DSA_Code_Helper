# @ds-problem: 03_stack_queue/P15_luogu_p1739
import sys


def check_expr(s: str) -> bool:
    # TODO: 判断 '@' 之前的圆括号是否匹配
    return False


def main() -> None:
    s = sys.stdin.read().strip()
    if not s:
        return
    sys.stdout.write(("YES" if check_expr(s) else "NO") + "\n")


if __name__ == "__main__":
    main()
