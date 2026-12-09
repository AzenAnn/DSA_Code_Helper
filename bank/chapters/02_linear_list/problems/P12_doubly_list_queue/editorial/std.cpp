// @ds-problem: 02_linear_list/P12_doubly_list_queue
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    if (!(std::cin >> n)) return 0;

    // Node 0 acts as a circular doubly-linked sentinel: R[0] is head, L[0] is tail
    std::vector<int> L(n + 1, 0), R(n + 1, 0);
    std::vector<char> removed(n + 1, 0);

    R[0] = 1;
    L[0] = 1;
    L[1] = 0;
    R[1] = 0;

    for (int i = 2; i <= n; i++) {
        int k = 0, p = 0;
        std::cin >> k >> p;
        if (p == 0) {
            int pre = L[k];
            R[pre] = i;
            L[i] = pre;
            R[i] = k;
            L[k] = i;
        } else {
            int nxt = R[k];
            R[k] = i;
            L[i] = k;
            R[i] = nxt;
            L[nxt] = i;
        }
    }

    int m = 0;
    if (std::cin >> m) {
        for (int i = 0; i < m; i++) {
            int x = 0;
            std::cin >> x;
            if (x >= 1 && x <= n && !removed[x]) {
                removed[x] = 1;
                int pre = L[x];
                int nxt = R[x];
                R[pre] = nxt;
                L[nxt] = pre;
            }
        }
    }

    if (R[0] == 0) {
        std::cout << "EMPTY\n";
        return 0;
    }

    bool first = true;
    for (int cur = R[0]; cur != 0; cur = R[cur]) {
        if (!first) std::cout << ' ';
        std::cout << cur;
        first = false;
    }
    std::cout << '\n';
    return 0;
}
