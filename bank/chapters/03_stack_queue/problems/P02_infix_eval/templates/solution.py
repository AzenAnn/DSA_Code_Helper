# @ds-problem: 03_stack_queue/P02_infix_eval
import sys


def eval_infix(expr: str) -> int:
    # TODO: 使用双栈直接计算中缀表达式（注意整数除法向零取整）
    return 0


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    t = int(lines[0].strip())
    out = []
    for i in range(1, t + 1):
        out.append(str(eval_infix(lines[i])))
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
