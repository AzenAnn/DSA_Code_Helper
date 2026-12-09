// @ds-problem: 02_linear_list/P06_array_intersection
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(std::cin >> n >> m)) return 0;
    std::vector<int> a(n), b(m);
    for (int i = 0; i < n; i++) std::cin >> a[i];
    for (int j = 0; j < m; j++) std::cin >> b[j];

    std::sort(a.begin(), a.end());
    std::sort(b.begin(), b.end());

    std::vector<int> ans;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] < b[j]) {
            i++;
        } else if (a[i] > b[j]) {
            j++;
        } else {
            if (ans.empty() || ans.back() != a[i]) {
                ans.push_back(a[i]);
            }
            i++;
            j++;
        }
    }

    if (ans.empty()) {
        std::cout << "EMPTY\n";
    } else {
        for (size_t k = 0; k < ans.size(); k++) {
            if (k > 0) std::cout << ' ';
            std::cout << ans[k];
        }
        std::cout << '\n';
    }
    return 0;
}
