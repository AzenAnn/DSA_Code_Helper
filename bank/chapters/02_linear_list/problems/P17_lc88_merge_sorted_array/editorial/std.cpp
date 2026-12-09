#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<int> nums1(m + n, 0);
    for (int i = 0; i < m; ++i) cin >> nums1[i];
    vector<int> nums2(n);
    for (int j = 0; j < n; ++j) cin >> nums2[j];

    int p1 = m - 1;
    int p2 = n - 1;
    int p = m + n - 1;
    while (p1 >= 0 && p2 >= 0) {
        if (nums1[p1] > nums2[p2]) {
            nums1[p--] = nums1[p1--];
        } else {
            nums1[p--] = nums2[p2--];
        }
    }
    while (p2 >= 0) {
        nums1[p--] = nums2[p2--];
    }

    for (int i = 0; i < m + n; ++i) {
        if (i > 0) cout << ' ';
        cout << nums1[i];
    }
    cout << '\n';
    return 0;
}
