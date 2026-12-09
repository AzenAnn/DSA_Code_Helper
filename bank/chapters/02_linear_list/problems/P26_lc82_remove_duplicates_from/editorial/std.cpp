#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

ListNode* deleteDuplicates(ListNode* head) {
    ListNode dummy(0, head);
    ListNode* prev = &dummy;
    while (prev->next != nullptr && prev->next->next != nullptr) {
        if (prev->next->val == prev->next->next->val) {
            int dupVal = prev->next->val;
            while (prev->next != nullptr && prev->next->val == dupVal) {
                ListNode* del = prev->next;
                prev->next = del->next;
                delete del;
            }
        } else {
            prev = prev->next;
        }
    }
    return dummy.next;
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

    ListNode* head = deleteDuplicates(dummy.next);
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
