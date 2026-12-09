#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    int cnt[2] = {0, 0};
    for (int i = 0; i < n; ++i) {
        int x = 0;
        cin >> x;
        cnt[x]++;
    }
    vector<int> sandwiches(n);
    for (int i = 0; i < n; ++i) {
        cin >> sandwiches[i];
    }

    for (int s : sandwiches) {
        if (cnt[s] > 0) {
            cnt[s]--;
        } else {
            break;
        }
    }

    cout << (cnt[0] + cnt[1]) << '\n';
    return 0;
}
