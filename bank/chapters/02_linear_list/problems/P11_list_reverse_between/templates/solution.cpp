// @ds-problem: 02_linear_list/P11_list_reverse_between
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* reverseBetween(ListNode* head, int left, int right) {
    // TODO: 原地反转单链表从第 left 到第 right 个结点（1-indexed），返回新表头
    (void)left;
    (void)right;
    return head;
}
