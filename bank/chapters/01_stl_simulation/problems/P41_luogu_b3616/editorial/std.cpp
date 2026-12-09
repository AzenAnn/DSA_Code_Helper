#include <iostream>
#include <queue>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    queue<int> q;
    for (int i = 0; i < n; i++) {
        int op = 0;
        cin >> op;
        if (op == 1) {
            int x = 0;
            cin >> x;
            q.push(x);
        } else if (op == 2) {
            if (q.empty()) {
                cout << "ERR_CANNOT_POP\n";
            } else {
                q.pop();
            }
        } else if (op == 3) {
            if (q.empty()) {
                cout << "ERR_CANNOT_QUERY\n";
            } else {
                cout << q.front() << '\n';
            }
        } else if (op == 4) {
            cout << q.size() << '\n';
        }
    }
    return 0;
}
