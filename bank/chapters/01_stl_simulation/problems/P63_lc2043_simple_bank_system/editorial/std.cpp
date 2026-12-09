#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;
    vector<long long> bal(n + 1, 0);
    for (int i = 1; i <= n; ++i) {
        cin >> bal[i];
    }

    auto valid = [n](int id) { return id >= 1 && id <= n; };

    for (int i = 0; i < q; ++i) {
        string op;
        cin >> op;
        if (op == "TRANSFER") {
            int a1 = 0, a2 = 0;
            long long m = 0;
            cin >> a1 >> a2 >> m;
            if (valid(a1) && valid(a2) && bal[a1] >= m) {
                bal[a1] -= m;
                bal[a2] += m;
                cout << "true\n";
            } else {
                cout << "false\n";
            }
        } else if (op == "DEPOSIT") {
            int a = 0;
            long long m = 0;
            cin >> a >> m;
            if (valid(a)) {
                bal[a] += m;
                cout << "true\n";
            } else {
                cout << "false\n";
            }
        } else if (op == "WITHDRAW") {
            int a = 0;
            long long m = 0;
            cin >> a >> m;
            if (valid(a) && bal[a] >= m) {
                bal[a] -= m;
                cout << "true\n";
            } else {
                cout << "false\n";
            }
        }
    }
    return 0;
}
