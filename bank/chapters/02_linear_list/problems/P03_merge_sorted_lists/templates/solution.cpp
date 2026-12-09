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
    // TODO: 使用哨兵结点原地合并两个有序单链表（不新建数据结点）
    return l1 != nullptr ? l1 : l2;
}
