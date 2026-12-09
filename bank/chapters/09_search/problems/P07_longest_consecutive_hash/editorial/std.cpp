// @ds-problem: 09_search/P07_longest_consecutive_hash
#include <algorithm>
#include <iostream>
#include <unordered_set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }

    unordered_set<long long> st;
    st.reserve(static_cast<size_t>(n) * 2 + 1);
    for (int i = 0; i < n; i++) {
        long long x = 0;
        cin >> x;
        st.insert(x);
    }

    long long best = 0;
    for (long long x : st) {
        if (st.find(x - 1) == st.end()) {
            long long cur = x;
            while (st.find(cur) != st.end()) {
                ++cur;
            }
            best = max(best, cur - x);
        }
    }

    cout << best << '\n';
    return 0;
}
