#include <iostream>
#include <vector>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    long long low = 0;
    long long high = 0;
    if (!(cin >> n >> low >> high)) {
        return 0;
    }

    vector<long long> val(n + 1);
    vector<int> lc(n + 1), rc(n + 1);
    for (int i = 1; i <= n; ++i) {
        cin >> val[i] >> lc[i] >> rc[i];
    }

    long long ans = 0;
    vector<int> st;
    st.reserve(static_cast<size_t>(n));
    st.push_back(1);

    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        if (val[u] >= low && val[u] <= high) {
            ans += val[u];
        }
        if (val[u] > low && lc[u] != 0) {
            st.push_back(lc[u]);
        }
        if (val[u] < high && rc[u] != 0) {
            st.push_back(rc[u]);
        }
    }

    cout << ans << "\n";
    return 0;
}
