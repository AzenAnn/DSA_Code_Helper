// @ds-problem: 00_basics/P02_line_sum_format
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    string line;
    getline(cin, line);  // 吃掉第一行末尾残留换行符

    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        if (!getline(cin, line)) {
            line.clear();
        }
        stringstream ss(line);
        long long x = 0, sum = 0;
        int cnt = 0;
        while (ss >> x) {
            sum += x;
            cnt++;
        }
        if (cnt == 0) {
            cout << "0 0 0.00\n";
        } else {
            double avg = (sum == 0) ? 0.0 : static_cast<double>(sum) / cnt;
            cout << cnt << ' ' << sum << ' ' << avg << '\n';
        }
    }
    return 0;
}
