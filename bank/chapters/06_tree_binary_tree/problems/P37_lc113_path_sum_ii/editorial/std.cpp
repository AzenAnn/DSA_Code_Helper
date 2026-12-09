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
        cout << "NONE\n";
        return 0;
    }

    vector<long long> path;
    long long cur_sum = 0;
    int found = 0;

    vector<pair<int, int>> st;
    st.push_back({1, 0});
    while (!st.empty()) {
        auto [u, state] = st.back();
        st.pop_back();
        if (state == 0) {
            path.push_back(val[u]);
            cur_sum += val[u];
            st.push_back({u, 1});
            if (lc[u] == 0 && rc[u] == 0) {
                if (cur_sum == target) {
                    ++found;
                    for (size_t i = 0; i < path.size(); ++i) {
                        if (i > 0) cout << ' ';
                        cout << path[i];
                    }
                    cout << '\n';
                }
            } else {
                if (rc[u] != 0) st.push_back({rc[u], 0});
                if (lc[u] != 0) st.push_back({lc[u], 0});
            }
        } else {
            cur_sum -= path.back();
            path.pop_back();
        }
    }

    if (found == 0) {
        cout << "NONE\n";
    }
    return 0;
}
