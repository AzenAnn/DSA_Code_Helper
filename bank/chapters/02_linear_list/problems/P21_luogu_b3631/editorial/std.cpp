#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int q = 0;
    if (!(cin >> q)) return 0;

    vector<int> nxt(1000005, 0);
    for (int i = 0; i < q; ++i) {
        int op = 0, x = 0;
        cin >> op >> x;
        if (op == 1) {
            int y = 0;
            cin >> y;
            nxt[y] = nxt[x];
            nxt[x] = y;
        } else if (op == 2) {
            cout << nxt[x] << '\n';
        } else if (op == 3) {
            int del = nxt[x];
            if (del != 0) {
                nxt[x] = nxt[del];
                nxt[del] = 0;
            }
        }
    }
    return 0;
}
