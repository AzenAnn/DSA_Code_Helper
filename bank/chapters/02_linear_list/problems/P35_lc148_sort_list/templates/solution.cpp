// @ds-problem: 02_linear_list/P35_lc148_sort_list
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *sortList(ListNode *head) {
    // TODO: 使用 O(n log n) 链表归并排序对单链表升序排序
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    if (n == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    ListNode dummy(0);
    ListNode *tail = &dummy;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode *res = sortList(dummy.next);
    for (ListNode *p = res; p != nullptr; p = p->next) {
        if (p != res) cout << ' ';
        cout << p->val;
    }
    cout << '\n';

    while (res != nullptr) {
        ListNode *nxt = res->next;
        delete res;
        res = nxt;
    }
    return 0;
}
