#include <iostream>
#include <utility>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long target = 0;
    if (!(cin >> n >> target)) {
        return 0;
    }
    vector<long long> val(n + 1, 0);
    vector<int> lc(n + 1, 0), rc(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    if (n == 0) {
        cout << "NO\n";
        return 0;
    }

    vector<pair<int, long long>> st;
    st.push_back({1, val[1]});
    while (!st.empty()) {
        auto [u, cur] = st.back();
        st.pop_back();
        if (lc[u] == 0 && rc[u] == 0) {
            if (cur == target) {
                cout << "YES\n";
                return 0;
            }
            continue;
        }
        if (rc[u] != 0) st.push_back({rc[u], cur + val[rc[u]]});
        if (lc[u] != 0) st.push_back({lc[u], cur + val[lc[u]]});
    }

    cout << "NO\n";
    return 0;
}
