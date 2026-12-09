// @ds-problem: 02_linear_list/P07_rotate_array
#include <iostream>
#include <utility>
#include <vector>

static void reverseRange(std::vector<int>& a, int l, int r) {
    while (l < r) {
        std::swap(a[l], a[r]);
        l++;
        r--;
    }
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n = 0;
    long long p = 0;
    if (!(std::cin >> n >> p)) return 0;
    std::vector<int> a(n);
    for (int i = 0; i < n; i++) {
        std::cin >> a[i];
    }

    int shift = static_cast<int>(p % n);
    if (shift > 0) {
        reverseRange(a, 0, shift - 1);
        reverseRange(a, shift, n - 1);
        reverseRange(a, 0, n - 1);
    }

    for (int i = 0; i < n; i++) {
        if (i > 0) std::cout << ' ';
        std::cout << a[i];
    }
    std::cout << '\n';
    return 0;
}
