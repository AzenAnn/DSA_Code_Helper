# @ds-problem: 03_stack_queue/P13_lcci_03_01_three_in_one_lcci
import sys


class TripleInOne:
    def __init__(self, stack_size: int) -> None:
        self.cap = stack_size
        self.data = [0] * (3 * stack_size)
        self.sz = [0, 0, 0]

    def push(self, stack_num: int, value: int) -> None:
        # TODO: 若 stack_num 号栈未满，则将 value 压栈
        pass

    def pop(self, stack_num: int) -> int:
        # TODO: 弹出并返回 stack_num 号栈顶，空栈返回 -1
        return -1

    def peek(self, stack_num: int) -> int:
        # TODO: 返回 stack_num 号栈顶，空栈返回 -1
        return -1

    def is_empty(self, stack_num: int) -> bool:
        # TODO: 判断 stack_num 号栈是否为空
        return True


def main() -> None:
    lines = sys.stdin.read().splitlines()
    if not lines:
        return
    stack_size, q = map(int, lines[0].split())
    st = TripleInOne(stack_size)
    out = []
    for i in range(1, q + 1):
        parts = lines[i].split()
        op = parts[0]
        s = int(parts[1])
        if op == "push":
            st.push(s, int(parts[2]))
        elif op == "pop":
            out.append(str(st.pop(s)))
        elif op == "peek":
            out.append(str(st.peek(s)))
        elif op == "isEmpty":
            out.append("true" if st.is_empty(s) else "false")
    if out:
        sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
