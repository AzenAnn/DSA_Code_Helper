// @ds-problem: 02_linear_list/P28_lc19_remove_nth_node_from_e
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* removeNthFromEnd(ListNode* head, int k) {
    // TODO: 一趟扫描删除倒数第 k 个结点并返回新头指针
    (void)k;
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    // TODO: 建表、调用 removeNthFromEnd 并按格式输出（空表输出 EMPTY）
    (void)n;
    (void)k;
    return 0;
}
