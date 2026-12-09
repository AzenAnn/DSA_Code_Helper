// @ds-problem: 02_linear_list/P01_reverse_linked_list
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* reverseList(ListNode* head) {
    // TODO: 使用三指针原地反转单链表，返回反转后的新表头
    return head;
}
