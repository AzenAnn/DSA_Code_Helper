// @ds-problem: 02_linear_list/P36_lc25_reverse_nodes_in_k_gro
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *reverseKGroup(ListNode *head, int k) {
    // TODO: 每 k 个结点一组原地翻转单链表
    (void)k;
    return head;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, k;
    if (!(cin >> n >> k)) return 0;
    ListNode dummy(0);
    ListNode *tail = &dummy;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode *res = reverseKGroup(dummy.next, k);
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
