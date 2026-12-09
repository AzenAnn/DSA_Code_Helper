// @ds-problem: 08_sort/P07_odd_before_even
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) {
        return 0;
    }
    vector<int> odds;
    vector<int> evens;
    odds.reserve(n);
    evens.reserve(n);

    for (int i = 0; i < n; i++) {
        int x = 0;
        cin >> x;
        if ((x & 1) != 0) {
            odds.push_back(x);
        } else {
            evens.push_back(x);
        }
    }

    bool first = true;
    for (int x : odds) {
        if (!first) {
            cout << ' ';
        }
        cout << x;
        first = false;
    }
    for (int x : evens) {
        if (!first) {
            cout << ' ';
        }
        cout << x;
        first = false;
    }
    cout << '\n';
    return 0;
}
