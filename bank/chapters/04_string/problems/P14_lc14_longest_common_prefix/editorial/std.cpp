#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<string> strs(n);
    for (int i = 0; i < n; ++i) {
        cin >> strs[i];
    }

    int len = static_cast<int>(strs[0].size());
    for (int i = 1; i < n && len > 0; ++i) {
        int m = static_cast<int>(strs[i].size());
        if (m < len) len = m;
        int j = 0;
        while (j < len && strs[0][j] == strs[i][j]) {
            ++j;
        }
        len = j;
    }

    if (len == 0) {
        cout << "-1\n";
    } else {
        cout << strs[0].substr(0, len) << '\n';
    }
    return 0;
}
