#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, q = 0;
    if (!(cin >> n >> q)) return 0;
    (void)n;

    int nextSeat = 1;
    priority_queue<int, vector<int>, greater<int>> freed;

    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "reserve") {
            int seat = 0;
            if (!freed.empty()) {
                seat = freed.top();
                freed.pop();
            } else {
                seat = nextSeat++;
            }
            cout << seat << '\n';
        } else {
            int x = 0;
            cin >> x;
            freed.push(x);
        }
    }
    return 0;
}
