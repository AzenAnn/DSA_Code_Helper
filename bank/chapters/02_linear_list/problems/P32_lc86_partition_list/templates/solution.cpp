// @ds-problem: 02_linear_list/P32_lc86_partition_list
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* partitionList(ListNode* head, int x) {
    // TODO: 按阈值 x 稳定分隔链表，将 < x 放在 >= x 之前（注意尾结点置空防成环）
    (void)x;
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, x = 0;
    if (!(cin >> n >> x)) return 0;
    // TODO: 建表、调用 partitionList 并按格式输出（空表输出 EMPTY）
    (void)n;
    (void)x;
    return 0;
}
