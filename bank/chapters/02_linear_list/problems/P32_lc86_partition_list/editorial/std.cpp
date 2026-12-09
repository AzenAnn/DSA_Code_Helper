#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* partitionList(ListNode* head, int x) {
    ListNode smallDummy, largeDummy;
    ListNode* smallTail = &smallDummy;
    ListNode* largeTail = &largeDummy;

    for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
        if (cur->val < x) {
            smallTail->next = cur;
            smallTail = cur;
        } else {
            largeTail->next = cur;
            largeTail = cur;
        }
    }
    largeTail->next = nullptr;
    smallTail->next = largeDummy.next;
    return smallDummy.next;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, x = 0;
    if (!(cin >> n >> x)) return 0;

    ListNode dummy;
    ListNode* tail = &dummy;
    for (int i = 0; i < n; i++) {
        int v = 0;
        cin >> v;
        tail->next = new ListNode(v);
        tail = tail->next;
    }

    ListNode* head = partitionList(dummy.next, x);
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
