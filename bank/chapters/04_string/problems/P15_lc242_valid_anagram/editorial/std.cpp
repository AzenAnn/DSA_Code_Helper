#include <array>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s, t;
    if (!(cin >> s >> t)) return 0;

    if (s.size() != t.size()) {
        cout << "false\n";
        return 0;
    }

    array<int, 26> cnt{};
    for (char c : s) {
        ++cnt[c - 'a'];
    }
    for (char c : t) {
        if (--cnt[c - 'a'] < 0) {
            cout << "false\n";
            return 0;
        }
    }

    cout << "true\n";
    return 0;
}
