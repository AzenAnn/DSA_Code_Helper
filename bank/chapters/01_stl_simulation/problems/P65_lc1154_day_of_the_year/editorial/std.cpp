#include <iostream>
#include <string>
using namespace std;

static bool is_leap(int y) {
    return (y % 400 == 0) || (y % 4 == 0 && y % 100 != 0);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int mdays[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string s;
        cin >> s;
        int y = stoi(s.substr(0, 4));
        int m = stoi(s.substr(5, 2));
        int d = stoi(s.substr(8, 2));

        int ans = d;
        for (int i = 1; i < m; ++i) {
            ans += mdays[i];
        }
        if (m > 2 && is_leap(y)) {
            ans += 1;
        }
        cout << ans << '\n';
    }
    return 0;
}
