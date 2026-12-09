#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *mergeLists(ListNode *l1, ListNode *l2) {
    ListNode dummy(0);
    ListNode *tail = &dummy;
    while (l1 != nullptr && l2 != nullptr) {
        if (l1->val <= l2->val) {
            tail->next = l1;
            l1 = l1->next;
        } else {
            tail->next = l2;
            l2 = l2->next;
        }
        tail = tail->next;
    }
    tail->next = (l1 != nullptr) ? l1 : l2;
    return dummy.next;
}

ListNode *sortList(ListNode *head) {
    if (head == nullptr || head->next == nullptr) return head;
    int len = 0;
    for (ListNode *p = head; p != nullptr; p = p->next) ++len;

    ListNode dummy(0, head);
    for (int step = 1; step < len; step <<= 1) {
        ListNode *prev = &dummy;
        ListNode *curr = dummy.next;
        while (curr != nullptr) {
            ListNode *h1 = curr;
            for (int i = 1; i < step && curr->next != nullptr; ++i) {
                curr = curr->next;
            }
            ListNode *h2 = curr->next;
            curr->next = nullptr;
            curr = h2;
            for (int i = 1; i < step && curr != nullptr && curr->next != nullptr; ++i) {
                curr = curr->next;
            }
            ListNode *nextGroup = nullptr;
            if (curr != nullptr) {
                nextGroup = curr->next;
                curr->next = nullptr;
            }
            prev->next = mergeLists(h1, h2);
            while (prev->next != nullptr) {
                prev = prev->next;
            }
            curr = nextGroup;
        }
    }
    return dummy.next;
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
