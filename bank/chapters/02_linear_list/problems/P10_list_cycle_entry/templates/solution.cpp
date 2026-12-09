// @ds-problem: 02_linear_list/P10_list_cycle_entry
#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

ListNode* detectCycle(ListNode* head) {
    // TODO: 使用 Floyd 快慢指针判断是否有环；若有环返回环入口结点指针，否则返回 nullptr
    (void)head;
    return nullptr;
}
