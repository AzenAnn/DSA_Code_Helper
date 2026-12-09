# @ds-problem: 03_stack_queue/P09_rpn_eval
import sys


def eval_rpn(tokens: list[str]) -> int:
    # TODO: 使用栈计算后缀表达式（注意向零截断整数除法与左右操作数顺序）
    _ = tokens
    return 0


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    tokens = data[1:1 + n]
    sys.stdout.write(f"{eval_rpn(tokens)}\n")


if __name__ == "__main__":
    main()
