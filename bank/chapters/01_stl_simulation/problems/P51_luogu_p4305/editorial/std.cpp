#include <iostream>
#include <set>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        int n = 0;
        cin >> n;
        set<int> seen;
        bool first = true;
        for (int i = 0; i < n; i++) {
            int x = 0;
            cin >> x;
            if (seen.insert(x).second) {
                if (!first) cout << ' ';
                first = false;
                cout << x;
            }
        }
        cout << '\n';
    }
    return 0;
}
