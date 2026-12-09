#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* readList() {
    int len = 0;
    if (!(cin >> len)) return nullptr;
    ListNode dummy;
    ListNode* tail = &dummy;
    for (int i = 0; i < len; i++) {
        int x = 0;
        cin >> x;
        tail->next = new ListNode(x);
        tail = tail->next;
    }
    return dummy.next;
}

ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy;
    ListNode* tail = &dummy;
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

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    ListNode* l1 = readList();
    ListNode* l2 = readList();
    ListNode* head = mergeTwoLists(l1, l2);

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
