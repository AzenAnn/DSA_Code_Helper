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

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, left = 0, right = 0;
    if (!(std::cin >> n >> left >> right)) return 0;

    ListNode dummy(0);
    ListNode* rear = &dummy;
    for (int i = 0; i < n; i++) {
        int x = 0;
        std::cin >> x;
        rear->next = new ListNode(x);
        rear = rear->next;
    }

    ListNode* res = reverseBetween(dummy.next, left, right);
    if (res == nullptr) {
        std::cout << "EMPTY\n";
        return 0;
    }

    int steps = 0;
    std::vector<ListNode*> visited;
    visited.reserve(static_cast<size_t>(n));
    for (ListNode* p = res; p != nullptr; p = p->next) {
        if (steps >= n) {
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
