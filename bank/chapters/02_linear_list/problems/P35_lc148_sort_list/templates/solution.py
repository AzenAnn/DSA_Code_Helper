# @ds-problem: 02_linear_list/P35_lc148_sort_list
import sys
from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, nxt: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = nxt


def sort_list(head: Optional[ListNode]) -> Optional[ListNode]:
    # TODO: 使用 O(n log n) 链表归并排序对单链表升序排序
    return head


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    if n == 0:
        sys.stdout.write("EMPTY\n")
        return

    dummy = ListNode(0)
    tail = dummy
    for i in range(1, n + 1):
        tail.next = ListNode(int(data[i]))
        tail = tail.next

    res = sort_list(dummy.next)
    out = []
    cur = res
    while cur is not None:
        out.append(str(cur.val))
        cur = cur.next
    sys.stdout.write(" ".join(out) + "\n")


if __name__ == "__main__":
    main()
