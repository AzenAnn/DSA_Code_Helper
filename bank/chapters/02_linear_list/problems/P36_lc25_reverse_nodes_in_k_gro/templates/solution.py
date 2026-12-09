# @ds-problem: 02_linear_list/P36_lc25_reverse_nodes_in_k_gro
import sys
from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, nxt: Optional["ListNode"] = None) -> None:
        self.val = val
        self.next = nxt


def reverse_k_group(head: Optional[ListNode], k: int) -> Optional[ListNode]:
    # TODO: 每 k 个结点一组原地翻转单链表
    return head


def main() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n, k = int(data[0]), int(data[1])
    dummy = ListNode(0)
    tail = dummy
    for i in range(2, 2 + n):
        tail.next = ListNode(int(data[i]))
        tail = tail.next

    res = reverse_k_group(dummy.next, k)
    out = []
    cur = res
    while cur is not None:
        out.append(str(cur.val))
        cur = cur.next
    sys.stdout.write(" ".join(out) + "\n")


if __name__ == "__main__":
    main()
