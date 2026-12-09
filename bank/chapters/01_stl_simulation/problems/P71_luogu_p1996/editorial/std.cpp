#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;

    vector<int> circle(n);
    for (int i = 0; i < n; ++i) {
        circle[i] = i + 1;
    }

    int idx = 0;
    for (int step = 0; step < n; ++step) {
        idx = (idx + m - 1) % static_cast<int>(circle.size());
        if (step > 0) cout << ' ';
        cout << circle[idx];
        circle.erase(circle.begin() + idx);
        if (circle.empty()) break;
        if (idx == static_cast<int>(circle.size())) {
            idx = 0;
        }
    }
    cout << '\n';
    return 0;
}
