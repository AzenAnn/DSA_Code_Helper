// @ds-problem: 03_stack_queue/P10_monotonic_next_greater
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> nextGreaterIndices(const vector<int> &a) {
    int n = static_cast<int>(a.size()) - 1;
    vector<int> ans(n + 1, 0);
    stack<int> st;
    for (int i = 1; i <= n; ++i) {
        while (!st.empty() && a[st.top()] < a[i]) {
            ans[st.top()] = i;
            st.pop();
        }
        st.push(i);
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n + 1);
    for (int i = 1; i <= n; ++i) cin >> a[i];

    vector<int> ans = nextGreaterIndices(a);
    for (int i = 1; i <= n; ++i) {
        cout << ans[i] << (i < n ? ' ' : '\n');
    }
    return 0;
}
