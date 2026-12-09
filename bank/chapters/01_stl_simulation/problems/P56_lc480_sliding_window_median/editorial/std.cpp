#include <iomanip>
#include <iostream>
#include <iterator>
#include <set>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // lo 保存较小的一半，hi 保存较大的一半
    // 不变量：lo.size() == hi.size() 或 lo.size() == hi.size() + 1
    multiset<long long> lo, hi;

    auto balance = [&]() {
        while (lo.size() > hi.size() + 1) {
            auto it = prev(lo.end());
            hi.insert(*it);
            lo.erase(it);
        }
        while (lo.size() < hi.size()) {
            auto it = hi.begin();
            lo.insert(*it);
            hi.erase(it);
        }
    };

    auto add = [&](long long x) {
        if (lo.empty() || x <= *lo.rbegin()) {
            lo.insert(x);
        } else {
            hi.insert(x);
        }
        balance();
    };

    auto removeOne = [&](long long x) {
        auto it = lo.find(x);
        if (it != lo.end()) {
            lo.erase(it);
        } else {
            hi.erase(hi.find(x));
        }
        balance();
    };

    cout << fixed << setprecision(1);
    for (int i = 0; i < n; i++) {
        add(a[i]);
        if (i >= k) {
            removeOne(a[i - k]);
        }
        if (i >= k - 1) {
            if (i > k - 1) cout << ' ';
            double med = (k % 2 == 1)
                ? static_cast<double>(*lo.rbegin())
                : static_cast<double>(*lo.rbegin() + *hi.begin()) / 2.0;
            cout << med;
        }
    }
    cout << '\n';
    return 0;
}
