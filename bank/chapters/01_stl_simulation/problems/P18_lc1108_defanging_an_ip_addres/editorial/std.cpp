#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string address;
    if (!(cin >> address)) return 0;

    string ans;
    ans.reserve(address.size() + 6);
    for (char c : address) {
        if (c == '.') {
            ans += "[.]";
        } else {
            ans.push_back(c);
        }
    }
    cout << ans << '\n';
    return 0;
}
