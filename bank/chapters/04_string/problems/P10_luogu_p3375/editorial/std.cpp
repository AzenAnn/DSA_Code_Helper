#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s1, s2;
    if (!(cin >> s1 >> s2)) return 0;

    int n = static_cast<int>(s1.size());
    int m = static_cast<int>(s2.size());

    vector<int> pi(m, 0);
    for (int i = 1, j = 0; i < m; ++i) {
        while (j > 0 && s2[i] != s2[j]) j = pi[j - 1];
        if (s2[i] == s2[j]) ++j;
        pi[i] = j;
    }

    for (int i = 0, j = 0; i < n; ++i) {
        while (j > 0 && s1[i] != s2[j]) j = pi[j - 1];
        if (s1[i] == s2[j]) ++j;
        if (j == m) {
            cout << (i - m + 2) << '\n';
            j = pi[j - 1];
        }
    }

    for (int i = 0; i < m; ++i) {
        if (i > 0) cout << ' ';
        cout << pi[i];
    }
    cout << '\n';
    return 0;
}
