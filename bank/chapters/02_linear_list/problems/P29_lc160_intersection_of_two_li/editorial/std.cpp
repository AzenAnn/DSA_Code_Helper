#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int id;
    int val;
    ListNode* next;
    ListNode(int i = 0, int v = 0, ListNode* nxt = nullptr)
        : id(i), val(v), next(nxt) {}
};

ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
    ListNode* pA = headA;
    ListNode* pB = headB;
    while (pA != pB) {
        pA = (pA != nullptr) ? pA->next : headB;
        pB = (pB != nullptr) ? pB->next : headA;
    }
    return pA;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, headAId = -1, headBId = -1;
    if (!(cin >> n >> headAId >> headBId)) return 0;

    vector<ListNode*> nodes(n + 1, nullptr);
    vector<int> nextId(n + 1, -1);
    for (int i = 1; i <= n; i++) {
        int val = 0, nxt = -1;
        cin >> val >> nxt;
        nodes[i] = new ListNode(i, val);
        nextId[i] = nxt;
    }
    for (int i = 1; i <= n; i++) {
        if (nextId[i] != -1) {
            nodes[i]->next = nodes[nextId[i]];
        }
    }

    ListNode* headA = (headAId != -1) ? nodes[headAId] : nullptr;
    ListNode* headB = (headBId != -1) ? nodes[headBId] : nullptr;
    ListNode* ans = getIntersectionNode(headA, headB);

    if (ans == nullptr) {
        cout << -1 << '\n';
    } else {
        cout << ans->id << ' ' << ans->val << '\n';
    }

    for (int i = 1; i <= n; i++) {
        delete nodes[i];
    }
    return 0;
}
