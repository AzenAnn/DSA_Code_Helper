// @ds-problem: 01_stl_simulation/P13_min_time_diff
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

static int to_minutes(const string &s) {
    int hh = (s[0] - '0') * 10 + (s[1] - '0');
    int mm = (s[3] - '0') * 10 + (s[4] - '0');
    return hh * 60 + mm;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    if (n > 1440) {
        cout << 0 << '\n';
        return 0;
    }

    vector<int> mins(n);
    for (int i = 0; i < n; ++i) {
        string s;
        cin >> s;
        mins[i] = to_minutes(s);
    }

    sort(mins.begin(), mins.end());

    int ans = 1440 - mins.back() + mins.front();
    for (int i = 1; i < n; ++i) {
        ans = min(ans, mins[i] - mins[i - 1]);
    }
    cout << ans << '\n';
    return 0;
}
