#include <iostream>
#include <vector>
using namespace std;

vector<int> dailyTemperatures(const vector<int> &t) {
    const int n = static_cast<int>(t.size());
    vector<int> ans(n, 0);
    vector<int> st;
    st.reserve(n);
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && t[i] > t[st.back()]) {
            int idx = st.back();
            st.pop_back();
            ans[idx] = i - idx;
        }
        st.push_back(i);
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> t(n);
    for (int i = 0; i < n; ++i) cin >> t[i];

    vector<int> ans = dailyTemperatures(t);
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
