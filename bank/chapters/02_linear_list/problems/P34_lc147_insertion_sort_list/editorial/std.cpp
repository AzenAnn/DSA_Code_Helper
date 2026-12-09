#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    explicit ListNode(int v, ListNode *nxt = nullptr) : val(v), next(nxt) {}
};

ListNode *insertionSortList(ListNode *head) {
    if (head == nullptr || head->next == nullptr) return head;
    ListNode dummy(0, head);
    ListNode *lastSorted = head;
    ListNode *curr = head->next;
    while (curr != nullptr) {
        if (lastSorted->val <= curr->val) {
            lastSorted = lastSorted->next;
        } else {
            ListNode *prev = &dummy;
            while (prev->next->val <= curr->val) {
                prev = prev->next;
            }
            lastSorted->next = curr->next;
            curr->next = prev->next;
            prev->next = curr;
        }
        curr = lastSorted->next;
    }
    return dummy.next;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    ListNode dummy(0);
    ListNode *tail = &dummy;
    for (int i = 0; i < n; ++i) {
        int x;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode *sortedHead = insertionSortList(dummy.next);
    for (ListNode *p = sortedHead; p != nullptr; p = p->next) {
        if (p != sortedHead) cout << ' ';
        cout << p->val;
    }
    cout << '\n';

    while (sortedHead != nullptr) {
        ListNode *nxt = sortedHead->next;
        delete sortedHead;
        sortedHead = nxt;
    }
    return 0;
}
