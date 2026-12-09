// @ds-problem: 02_linear_list/P09_list_dedup_sorted
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* deleteDuplicates(ListNode* head) {
    // TODO: 原地删除升序单链表中的重复结点并释放多余内存，返回头指针
    return head;
}
