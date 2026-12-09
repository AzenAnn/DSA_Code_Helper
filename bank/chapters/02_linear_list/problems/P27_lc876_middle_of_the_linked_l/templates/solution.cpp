// @ds-problem: 02_linear_list/P27_lc876_middle_of_the_linked_l
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* middleNode(ListNode* head) {
    // TODO: 使用快慢指针返回链表中间结点（偶数长度返回第二个中间结点）
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    // TODO: 建表、调用 middleNode 并输出从中间结点到表尾的值
    (void)n;
    return 0;
}
