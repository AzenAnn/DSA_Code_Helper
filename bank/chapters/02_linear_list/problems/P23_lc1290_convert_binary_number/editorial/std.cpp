#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    ListNode dummy;
    ListNode* tail = &dummy;
    for (int i = 0; i < n; i++) {
        int bit = 0;
        cin >> bit;
        tail->next = new ListNode(bit);
        tail = tail->next;
    }

    long long ans = 0;
    for (ListNode* cur = dummy.next; cur != nullptr; cur = cur->next) {
        ans = (ans << 1) | cur->val;
    }
    cout << ans << '\n';

    ListNode* cur = dummy.next;
    while (cur != nullptr) {
        ListNode* nxt = cur->next;
        delete cur;
        cur = nxt;
    }
    return 0;
}
