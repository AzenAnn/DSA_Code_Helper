#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    ListNode dummy;
    ListNode* tail = &dummy;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode* mid = middleNode(dummy.next);
    bool first = true;
    for (ListNode* cur = mid; cur != nullptr; cur = cur->next) {
        if (!first) cout << ' ';
        first = false;
        cout << cur->val;
    }
    cout << '\n';

    ListNode* cur = dummy.next;
    while (cur != nullptr) {
        ListNode* nxt = cur->next;
        delete cur;
        cur = nxt;
    }
    return 0;
}
