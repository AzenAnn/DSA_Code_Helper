#include <array>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    array<int, 26> cnt{};
    for (char c : s) {
        ++cnt[c - 'a'];
    }
    for (int i = 0; i < static_cast<int>(s.size()); ++i) {
        if (cnt[s[i] - 'a'] == 1) {
            cout << i << '\n';
            return 0;
        }
    }
    cout << -1 << '\n';
    return 0;
}
