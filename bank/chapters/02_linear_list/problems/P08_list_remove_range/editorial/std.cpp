// @ds-problem: 02_linear_list/P08_list_remove_range
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* removeRange(ListNode* head, int mink, int maxk) {
    ListNode dummy(0, head);
    ListNode* cur = &dummy;
    while (cur->next != nullptr) {
        if (cur->next->val >= mink && cur->next->val <= maxk) {
            ListNode* target = cur->next;
            cur->next = target->next;
            delete target;
        } else {
            cur = cur->next;
        }
    }
    return dummy.next;
}
