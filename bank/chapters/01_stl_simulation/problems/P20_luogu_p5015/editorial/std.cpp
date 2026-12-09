#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) {
        cout << 0 << '\n';
        return 0;
    }

    int ans = 0;
    for (char c : s) {
        if (c != ' ' && c != '\r' && c != '\n') {
            ++ans;
        }
    }
    cout << ans << '\n';
    return 0;
}
