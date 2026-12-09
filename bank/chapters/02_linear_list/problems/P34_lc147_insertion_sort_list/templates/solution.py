# @ds-problem: 02_linear_list/P34_lc147_insertion_sort_list
import sys
from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, nxt: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = nxt


def insertion_sort_list(head: Optional[ListNode]) -> Optional[ListNode]:
    # TODO: 对单链表进行插入排序并返回新的头结点
    return head


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    dummy = ListNode(0)
    tail = dummy
    for i in range(1, n + 1):
        tail.next = ListNode(int(data[i]))
        tail = tail.next

    sorted_head = insertion_sort_list(dummy.next)
    out = []
    cur = sorted_head
    while cur is not None:
        out.append(str(cur.val))
        cur = cur.next
    sys.stdout.write(" ".join(out) + "\n")


if __name__ == "__main__":
    main()
