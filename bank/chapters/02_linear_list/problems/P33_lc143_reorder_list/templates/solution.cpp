// @ds-problem: 02_linear_list/P33_lc143_reorder_list
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

void reorderList(ListNode* head) {
    // TODO: 找中点断链 -> 反转后半段 -> 交替穿插合并
    (void)head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    // TODO: 建表、调用 reorderList 并按格式输出（空表输出 EMPTY）
    (void)n;
    return 0;
}
