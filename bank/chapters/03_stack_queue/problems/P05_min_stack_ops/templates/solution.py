# @ds-problem: 03_stack_queue/P05_min_stack_ops
import sys


class MinStack:
    def __init__(self) -> None:
        # TODO: 初始化数据栈与辅助最小值栈
        pass

    def push(self, x: int) -> None:
        # TODO: 压入元素并 O(1) 维护最小值
        _ = x

    def pop(self) -> None:
        # TODO: 若非空则弹出栈顶
        pass

    def empty(self) -> bool:
        # TODO: 返回栈是否为空
        return True

    def top(self) -> int:
        # TODO: 返回栈顶元素
        return 0

    def get_min(self) -> int:
        # TODO: 返回栈内最小值
        return 0


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    q = int(data[0])
    idx = 1
    st = MinStack()
    out: list[str] = []
    for _ in range(q):
        op = data[idx]
        idx += 1
        if op == "PUSH":
            x = int(data[idx])
            idx += 1
            st.push(x)
        elif op == "POP":
            st.pop()
        elif op == "TOP":
            out.append("EMPTY" if st.empty() else str(st.top()))
        elif op == "MIN":
            out.append("EMPTY" if st.empty() else str(st.get_min()))
    if out:
        sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
