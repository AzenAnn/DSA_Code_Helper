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
    if (head == nullptr || left >= right) {
        return head;
    }

    ListNode dummy(0, head);
    ListNode* pre = &dummy;
    for (int i = 1; i < left; i++) {
        pre = pre->next;
    }

    ListNode* cur = pre->next;
    for (int i = 0; i < right - left; i++) {
        ListNode* nxt = cur->next;
        cur->next = nxt->next;
        nxt->next = pre->next;
        pre->next = nxt;
    }
    return dummy.next;
}
