#include <iostream>
#include <vector>

#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};
#endif

#include "solution.cpp"

static ListNode* readList(int &n) {
    if (!(std::cin >> n)) {
        n = 0;
        return nullptr;
    }
    ListNode dummy(0);
    ListNode* rear = &dummy;
    for (int i = 0; i < n; i++) {
        int x = 0;
        std::cin >> x;
        rear->next = new ListNode(x);
        rear = rear->next;
    }
    return dummy.next;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, m = 0;
    ListNode* l1 = readList(n);
    ListNode* l2 = readList(m);
    int total = n + m;

    ListNode* res = mergeTwoLists(l1, l2);
    if (res == nullptr) {
        std::cout << "EMPTY\n";
        return 0;
    }

    int steps = 0;
    std::vector<ListNode*> visited;
    visited.reserve(static_cast<size_t>(total));
    for (ListNode* p = res; p != nullptr; p = p->next) {
        if (steps >= total) {
            std::cout << "\nERROR_CYCLE_DETECTED\n";
            return 0;
        }
        if (steps > 0) std::cout << ' ';
        std::cout << p->val;
        visited.push_back(p);
        steps++;
    }
    std::cout << '\n';

    for (ListNode* node : visited) {
        delete node;
    }
    return 0;
}
