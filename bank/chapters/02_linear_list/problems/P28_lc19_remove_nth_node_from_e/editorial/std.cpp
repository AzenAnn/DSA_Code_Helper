#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* removeNthFromEnd(ListNode* head, int k) {
    ListNode dummy(0, head);
    ListNode* fast = &dummy;
    ListNode* slow = &dummy;
    for (int i = 0; i < k; i++) {
        fast = fast->next;
    }
    while (fast->next != nullptr) {
        fast = fast->next;
        slow = slow->next;
    }
    ListNode* del = slow->next;
    slow->next = del->next;
    delete del;
    return dummy.next;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;

    ListNode dummy;
    ListNode* tail = &dummy;
    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }

    ListNode* head = removeNthFromEnd(dummy.next, k);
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
