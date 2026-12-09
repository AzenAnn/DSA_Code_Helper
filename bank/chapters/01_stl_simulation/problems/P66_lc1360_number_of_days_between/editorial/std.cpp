#include <cstdlib>
#include <iostream>
#include <string>
using namespace std;

static bool is_leap(int y) {
    return (y % 400 == 0) || (y % 4 == 0 && y % 100 != 0);
}

static int to_days(const string& s) {
    static const int mdays[13] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    int y = stoi(s.substr(0, 4));
    int m = stoi(s.substr(5, 2));
    int d = stoi(s.substr(8, 2));

    int total = 0;
    for (int yr = 1900; yr < y; ++yr) {
        total += is_leap(yr) ? 366 : 365;
    }
    for (int mo = 1; mo < m; ++mo) {
        total += mdays[mo];
    }
    if (m > 2 && is_leap(y)) {
        total += 1;
    }
    total += d;
    return total;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string d1, d2;
        cin >> d1 >> d2;
        cout << abs(to_days(d1) - to_days(d2)) << '\n';
    }
    return 0;
}
