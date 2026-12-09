#include <iostream>
#include <vector>
using namespace std;

static long long merge_sort_count(vector<int>& a, vector<int>& tmp, int l, int r) {
    if (l >= r) {
        return 0;
    }
    int mid = l + (r - l) / 2;
    long long ans = merge_sort_count(a, tmp, l, mid) + merge_sort_count(a, tmp, mid + 1, r);

    int i = l;
    int j = mid + 1;
    int k = l;
    while (i <= mid && j <= r) {
        if (a[i] <= a[j]) {
            tmp[k++] = a[i++];
        } else {
            ans += static_cast<long long>(mid - i + 1);
            tmp[k++] = a[j++];
        }
    }
    while (i <= mid) {
        tmp[k++] = a[i++];
    }
    while (j <= r) {
        tmp[k++] = a[j++];
    }
    for (int p = l; p <= r; p++) {
        a[p] = tmp[p];
    }
    return ans;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> record(n);
    for (int i = 0; i < n; i++) {
        cin >> record[i];
    }
    if (n <= 1) {
        cout << 0 << '\n';
        return 0;
    }
    vector<int> tmp(n);
    cout << merge_sort_count(record, tmp, 0, n - 1) << '\n';
    return 0;
}
