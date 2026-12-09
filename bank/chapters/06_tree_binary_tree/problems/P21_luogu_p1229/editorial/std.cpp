#include <iostream>
#include <string>

using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string pre, post;
    if (!(cin >> pre >> post)) {
        return 0;
    }

    int n = static_cast<int>(pre.size());
    int cnt = 0;
    for (int i = 0; i + 1 < n; ++i) {
        for (int j = 0; j + 1 < n; ++j) {
            if (pre[i] == post[j + 1] && pre[i + 1] == post[j]) {
                ++cnt;
            }
        }
    }

    cout << (1LL << cnt) << '\n';
    return 0;
}
