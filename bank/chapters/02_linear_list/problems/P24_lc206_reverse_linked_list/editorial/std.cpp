#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur != nullptr) {
        ListNode* nxt = cur->next;
        cur->next = prev;
        prev = cur;
        cur = nxt;
    }
    return prev;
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

    ListNode* head = reverseList(dummy.next);
    if (head == nullptr) {
        cout << "EMPTY\n";
    } else {
        bool first = true;
        for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
            if (!first) cout << ' ';
            first = false;
            cout << cur->val;
        }
        cout << '\n';
    }

    while (head != nullptr) {
        ListNode* nxt = head->next;
        delete head;
        head = nxt;
    }
    return 0;
}
