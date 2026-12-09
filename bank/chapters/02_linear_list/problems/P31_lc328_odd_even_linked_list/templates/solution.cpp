// @ds-problem: 02_linear_list/P31_lc328_odd_even_linked_list
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* oddEvenList(ListNode* head) {
    // TODO: 原地将奇数位置结点聚合在前、偶数位置结点聚合在后
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    // TODO: 建表、调用 oddEvenList 并按格式输出（空表输出 EMPTY）
    (void)n;
    return 0;
}
