// @ds-problem: 03_stack_queue/P11_largest_rect_hist
#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

long long largestRectangleArea(const vector<long long> &h) {
    int n = static_cast<int>(h.size());
    stack<int> st;
    long long best = 0;
    for (int i = 0; i <= n; ++i) {
        long long curH = (i == n ? 0LL : h[i]);
        while (!st.empty() && h[st.top()] > curH) {
            long long height = h[st.top()];
            st.pop();
            int leftIdx = st.empty() ? -1 : st.top();
            long long width = static_cast<long long>(i - leftIdx - 1);
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> h(n);
    for (int i = 0; i < n; ++i) cin >> h[i];
    cout << largestRectangleArea(h) << '\n';
    return 0;
}
