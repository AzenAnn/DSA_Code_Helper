#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> nextGreaterElement(const vector<int> &nums1, const vector<int> &nums2) {
    unordered_map<int, int> nxt;
    nxt.reserve(nums2.size() * 2 + 1);
    vector<int> st;
    st.reserve(nums2.size());

    for (int x : nums2) {
        while (!st.empty() && x > st.back()) {
            nxt[st.back()] = x;
            st.pop_back();
        }
        st.push_back(x);
    }

    vector<int> ans;
    ans.reserve(nums1.size());
    for (int x : nums1) {
        auto it = nxt.find(x);
        ans.push_back(it == nxt.end() ? -1 : it->second);
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, n;
    if (!(cin >> m >> n)) return 0;
    vector<int> nums1(m), nums2(n);
    for (int i = 0; i < m; ++i) cin >> nums1[i];
    for (int i = 0; i < n; ++i) cin >> nums2[i];

    vector<int> ans = nextGreaterElement(nums1, nums2);
    for (int i = 0; i < m; ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    cout << '\n';
    return 0;
}
