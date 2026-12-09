// @ds-problem: 08_sort/P01_kth_largest
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int quickSelect(vector<int>& a, int target) {
    int l = 0;
    int r = static_cast<int>(a.size()) - 1;
    unsigned int seed = 20260601u;
    while (l < r) {
        seed = seed * 1664525u + 1013904223u;
        int pivot = a[l + static_cast<int>(seed % static_cast<unsigned int>(r - l + 1))];
        int lt = l;
        int i = l;
        int gt = r;
        while (i <= gt) {
            if (a[i] < pivot) {
                swap(a[lt], a[i]);
                lt++;
                i++;
            } else if (a[i] > pivot) {
                swap(a[i], a[gt]);
                gt--;
            } else {
                i++;
            }
        }
        if (target < lt) {
            r = lt - 1;
        } else if (target > gt) {
            l = gt + 1;
        } else {
            return pivot;
        }
    }
    return a[l];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, k = 0;
    if (!(cin >> n >> k)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    int target = n - k;
    cout << quickSelect(a, target) << '\n';
    return 0;
}
