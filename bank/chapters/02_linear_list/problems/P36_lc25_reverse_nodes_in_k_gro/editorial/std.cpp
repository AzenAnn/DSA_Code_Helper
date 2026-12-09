#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *reverseKGroup(ListNode *head, int k) {
    if (head == nullptr || k <= 1) return head;
    ListNode dummy(0, head);
    ListNode *pre = &dummy;
    while (true) {
        ListNode *tail = pre;
        for (int i = 0; i < k; ++i) {
            tail = tail->next;
            if (tail == nullptr) {
                return dummy.next;
            }
        }
        ListNode *nex = tail->next;
        ListNode *prev = nex;
        ListNode *cur = pre->next;
        while (prev != tail) {
            ListNode *nxt = cur->next;
            cur->next = prev;
            prev = cur;
            cur = nxt;
        }
        ListNode *newTail = pre->next;
        pre->next = tail;
        pre = newTail;
    }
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
