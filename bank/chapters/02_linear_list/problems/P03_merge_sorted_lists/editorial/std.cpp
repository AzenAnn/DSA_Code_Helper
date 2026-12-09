// @ds-problem: 02_linear_list/P03_merge_sorted_lists
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0);
    ListNode* rear = &dummy;
    while (l1 != nullptr && l2 != nullptr) {
        if (l1->val <= l2->val) {
            rear->next = l1;
            l1 = l1->next;
        } else {
            rear->next = l2;
            l2 = l2->next;
        }
        rear = rear->next;
    }
    rear->next = (l1 != nullptr) ? l1 : l2;
    return dummy.next;
}
