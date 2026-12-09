#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q;
    string s;
    if (!(cin >> q >> s)) return 0;

    for (int i = 0; i < q; ++i) {
        int op;
        cin >> op;
        if (op == 1) {
            string t;
            cin >> t;
            s += t;
            cout << s << '\n';
        } else if (op == 2) {
            int a, b;
            cin >> a >> b;
            s = s.substr(static_cast<size_t>(a), static_cast<size_t>(b));
            cout << s << '\n';
        } else if (op == 3) {
            int a;
            string t;
            cin >> a >> t;
            s.insert(static_cast<size_t>(a), t);
            cout << s << '\n';
        } else if (op == 4) {
            string t;
            cin >> t;
            size_t pos = s.find(t);
            if (pos == string::npos) cout << -1 << '\n';
            else cout << pos << '\n';
        }
    }
    return 0;
}
