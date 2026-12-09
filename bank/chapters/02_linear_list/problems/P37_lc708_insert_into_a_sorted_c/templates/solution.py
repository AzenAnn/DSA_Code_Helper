# @ds-problem: 02_linear_list/P37_lc708_insert_into_a_sorted_c
import sys
from typing import Optional


class Node:
    def __init__(self, val: int = 0, nxt: Optional["Node"] = None) -> None:
        self.val = val
        self.next = nxt


def insert_circular(head: Optional[Node], insert_val: int) -> Node:
    # TODO: 将 insert_val 插入循环非降序单链表中，返回入口结点 head
    node = Node(insert_val)
    if head is None:
        node.next = node
        return node
    node.next = head.next
    head.next = node
    return head


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    insert_val = int(data[1])

    head = None
    tail = None
    for i in range(n):
        node = Node(int(data[2 + i]))
        if head is None:
            head = tail = node
        else:
            assert tail is not None
            tail.next = node
            tail = node
    if tail is not None:
        tail.next = head

    head = insert_circular(head, insert_val)
    out = []
    cur = head
    for _ in range(n + 1):
        assert cur is not None
        out.append(str(cur.val))
        cur = cur.next
    sys.stdout.write(" ".join(out) + "\n")


if __name__ == "__main__":
    main()
