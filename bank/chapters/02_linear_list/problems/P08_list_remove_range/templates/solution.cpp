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
    // TODO: 使用虚拟头结点删除所有满足 mink <= val <= maxk 的结点并释放内存
    (void)mink;
    (void)maxk;
    return head;
}
