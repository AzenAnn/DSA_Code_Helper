#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) {
        cin >> nums[i];
    }

    int k = 0;
    for (int i = 0; i < n; ++i) {
        if (k == 0 || nums[i] != nums[k - 1]) {
            nums[k++] = nums[i];
        }
    }

    cout << k << '\n';
    if (k > 0) {
        for (int i = 0; i < k; ++i) {
            if (i > 0) cout << ' ';
            cout << nums[i];
        }
        cout << '\n';
    }
    return 0;
}
