# @ds-problem: 03_stack_queue/P07_validate_stack_seq
import sys


def validate_stack_sequence(pushed: list[int], popped: list[int]) -> bool:
    # TODO: 使用辅助栈模拟入栈与出栈过程，判断 popped 是否合法
    _ = (pushed, popped)
    return False


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    t = int(data[0])
    idx = 1
    out: list[str] = []
    for _ in range(t):
        n = int(data[idx])
        idx += 1
        pushed = list(map(int, data[idx:idx + n]))
        idx += n
        popped = list(map(int, data[idx:idx + n]))
        idx += n
        out.append("Yes" if validate_stack_sequence(pushed, popped) else "No")
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
