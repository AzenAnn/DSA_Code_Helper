// @ds-problem: 02_linear_list/P25_lc21_merge_two_sorted_lists
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    // TODO: 合并两个非递减有序单链表并返回合并后的头指针
    (void)l1;
    (void)l2;
    return nullptr;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // TODO: 读入两个链表，调用 mergeTwoLists 并输出结果（双空输出 EMPTY）
    return 0;
}
