// @ds-problem: 09_search/P06_rotated_sorted_search
#include <iostream>
#include <vector>
using namespace std;

static int find_min_index(const vector<int>& a) {
    int l = 0;
    int r = static_cast<int>(a.size()) - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (a[mid] > a[r]) {
            l = mid + 1;
        } else {
            r = mid;
        }
    }
    return l;
}

static int search_rotated(const vector<int>& a, int target) {
    int l = 0;
    int r = static_cast<int>(a.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (a[mid] == target) {
            return mid;
        }
        if (a[l] <= a[mid]) {
            if (a[l] <= target && target < a[mid]) {
                r = mid - 1;
            } else {
                l = mid + 1;
            }
        } else {
            if (a[mid] < target && target <= a[r]) {
                l = mid + 1;
            } else {
                r = mid - 1;
            }
        }
    }
    return -1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    int q = 0;
    if (!(cin >> n >> q)) {
        return 0;
    }
    vector<int> a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    int min_idx = find_min_index(a);
    cout << a[min_idx] << ' ' << min_idx << '\n';

    while (q--) {
        int x = 0;
        cin >> x;
        cout << search_rotated(a, x) << '\n';
    }

    return 0;
}
