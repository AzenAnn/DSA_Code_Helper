# @ds-problem: 03_stack_queue/P01_valid_parentheses
import sys


def is_valid(s: str) -> bool:
    # TODO: 使用栈检验括号序列是否合法
    return False


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    out = []
    for i in range(1, t + 1):
        out.append("YES" if is_valid(data[i]) else "NO")
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
