# @ds-problem: 03_stack_queue/P06_circular_queue_ops
import sys


class CircularQueue:
    def __init__(self, k: int) -> None:
        self.cap = k + 1
        self.buf = [0] * self.cap
        self.head = 0
        self.tail = 0

    def enqueue(self, x: int) -> bool:
        # TODO: 若未满则入队返回 True，否则返回 False
        _ = x
        return False

    def dequeue(self) -> bool:
        # TODO: 若非空则出队返回 True，否则返回 False
        return False

    def front(self) -> int:
        # TODO: 返回队头元素，空队列返回 -1
        return -1

    def rear(self) -> int:
        # TODO: 返回队尾元素，空队列返回 -1
        return -1

    def size(self) -> int:
        # TODO: 返回当前队列元素个数
        return 0


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    k, q = int(data[0]), int(data[1])
    cq = CircularQueue(k)
    idx = 2
    out: list[str] = []
    for _ in range(q):
        op = data[idx]
        idx += 1
        if op == "ENQUEUE":
            x = int(data[idx])
            idx += 1
            out.append("OK" if cq.enqueue(x) else "FULL")
        elif op == "DEQUEUE":
            out.append("OK" if cq.dequeue() else "EMPTY")
        elif op == "FRONT":
            out.append(str(cq.front()))
        elif op == "REAR":
            out.append(str(cq.rear()))
        elif op == "SIZE":
            out.append(str(cq.size()))
    sys.stdout.write("\n".join(out) + "\n")


if __name__ == "__main__":
    main()
