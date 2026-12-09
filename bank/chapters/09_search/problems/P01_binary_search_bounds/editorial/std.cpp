// @ds-problem: 09_search/P01_binary_search_bounds
#include <iostream>
#include <vector>
using namespace std;

// 第一个 >= x 的下标，不存在返回 n
int firstGE(const vector<int>& a, int x) {
    int l = 0;
    int r = static_cast<int>(a.size());
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] >= x) {
            r = mid;
        } else {
            l = mid + 1;
        }
    }
    return l;
}

// 第一个 > x 的下标，不存在返回 n
int firstGT(const vector<int>& a, int x) {
    int l = 0;
    int r = static_cast<int>(a.size());
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] > x) {
            r = mid;
        } else {
            l = mid + 1;
        }
    }
    return l;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    while (q--) {
        int x = 0;
        cin >> x;
        int lb = firstGE(a, x);
        if (lb == n || a[lb] != x) {
            cout << "-1 -1 0\n";
        } else {
            int ub = firstGT(a, x);
            cout << lb << ' ' << (ub - 1) << ' ' << (ub - lb) << '\n';
        }
    }
    return 0;
}
