#include <deque>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    deque<int> qmin, qmax;
    vector<int> mins, maxs;
    mins.reserve(n - k + 1);
    maxs.reserve(n - k + 1);

    for (int i = 0; i < n; i++) {
        while (!qmin.empty() && a[qmin.back()] >= a[i]) qmin.pop_back();
        qmin.push_back(i);
        if (qmin.front() <= i - k) qmin.pop_front();

        while (!qmax.empty() && a[qmax.back()] <= a[i]) qmax.pop_back();
        qmax.push_back(i);
        if (qmax.front() <= i - k) qmax.pop_front();

        if (i >= k - 1) {
            mins.push_back(a[qmin.front()]);
            maxs.push_back(a[qmax.front()]);
        }
    }

    for (int i = 0; i < static_cast<int>(mins.size()); i++) {
        if (i) cout << ' ';
        cout << mins[i];
    }
    cout << '\n';
    for (int i = 0; i < static_cast<int>(maxs.size()); i++) {
        if (i) cout << ' ';
        cout << maxs[i];
    }
    cout << '\n';
    return 0;
}
