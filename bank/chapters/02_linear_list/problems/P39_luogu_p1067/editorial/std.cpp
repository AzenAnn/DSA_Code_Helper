#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    bool first = true;
    for (int i = n; i >= 0; --i) {
        int c;
        cin >> c;
        if (c == 0) continue;

        if (first) {
            if (c < 0) cout << '-';
            first = false;
        } else {
            cout << (c > 0 ? '+' : '-');
        }

        int ac = (c < 0) ? -c : c;
        if (ac != 1 || i == 0) {
            cout << ac;
        }

        if (i > 1) {
            cout << "x^" << i;
        } else if (i == 1) {
            cout << 'x';
        }
    }
    if (first) {
        cout << '0';
    }
    cout << '\n';
    return 0;
}
