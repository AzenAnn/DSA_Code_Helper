#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    int cand1 = 0, cand2 = 0;
    int cnt1 = 0, cnt2 = 0;
    for (int x : a) {
        if (cnt1 > 0 && x == cand1) {
            ++cnt1;
        } else if (cnt2 > 0 && x == cand2) {
            ++cnt2;
        } else if (cnt1 == 0) {
            cand1 = x;
            cnt1 = 1;
        } else if (cnt2 == 0) {
            cand2 = x;
            cnt2 = 1;
        } else {
            --cnt1;
            --cnt2;
        }
    }

    int real1 = 0, real2 = 0;
    for (int x : a) {
        if (cnt1 > 0 && x == cand1) ++real1;
        else if (cnt2 > 0 && x == cand2) ++real2;
    }

    vector<int> ans;
    if (cnt1 > 0 && real1 > n / 3) ans.push_back(cand1);
    if (cnt2 > 0 && real2 > n / 3) ans.push_back(cand2);
    sort(ans.begin(), ans.end());

    if (ans.empty()) {
        cout << "NONE\n";
    } else {
        for (size_t i = 0; i < ans.size(); ++i) {
            if (i > 0) cout << ' ';
            cout << ans[i];
        }
        cout << '\n';
    }
    return 0;
}
