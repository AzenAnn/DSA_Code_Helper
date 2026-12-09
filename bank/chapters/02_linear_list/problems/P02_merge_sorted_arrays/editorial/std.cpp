// @ds-problem: 02_linear_list/P02_merge_sorted_arrays
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    if (!(cin >> m)) return 0;
    vector<int> b(m);
    for (int j = 0; j < m; j++) cin >> b[j];

    if (n == 0 && m == 0) {
        cout << "EMPTY\n";
        return 0;
    }

    vector<int> c;
    c.reserve(static_cast<size_t>(n) + static_cast<size_t>(m));
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) c.push_back(a[i++]);
        else c.push_back(b[j++]);
    }
    while (i < n) c.push_back(a[i++]);
    while (j < m) c.push_back(b[j++]);

    for (size_t k = 0; k < c.size(); k++) {
        if (k > 0) cout << ' ';
        cout << c[k];
    }
    cout << '\n';
    return 0;
}
