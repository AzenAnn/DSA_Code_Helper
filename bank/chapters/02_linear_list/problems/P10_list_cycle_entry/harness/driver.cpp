#include <iostream>
#include <unordered_map>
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

    int n = 0, pos = -1;
    if (!(std::cin >> n >> pos)) return 0;

    std::vector<ListNode*> nodes;
    nodes.reserve(static_cast<size_t>(n));
    std::unordered_map<ListNode*, int> ptr_to_idx;
    ptr_to_idx.reserve(static_cast<size_t>(n) * 2 + 1);

    for (int i = 0; i < n; i++) {
        int x = 0;
        std::cin >> x;
        ListNode* node = new ListNode(x);
        nodes.push_back(node);
        ptr_to_idx[node] = i;
        if (i > 0) {
            nodes[i - 1]->next = node;
        }
    }

    if (n > 0 && pos >= 0 && pos < n) {
        nodes[n - 1]->next = nodes[pos];
    }

    ListNode* head = (n > 0) ? nodes[0] : nullptr;
    ListNode* res = detectCycle(head);

    if (res == nullptr) {
        std::cout << -1 << '\n';
    } else {
        auto it = ptr_to_idx.find(res);
        if (it == ptr_to_idx.end()) {
            std::cout << "INVALID_NODE\n";
        } else {
            std::cout << it->second << '\n';
        }
    }

    // Safely break cycle and free all allocated nodes
    if (n > 0) {
        nodes[n - 1]->next = nullptr;
    }
    for (ListNode* node : nodes) {
        delete node;
    }
    return 0;
}
