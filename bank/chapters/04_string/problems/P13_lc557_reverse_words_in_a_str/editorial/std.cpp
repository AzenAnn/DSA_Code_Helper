#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    if (!s.empty() && s.back() == '\r') s.pop_back();

    int n = static_cast<int>(s.size());
    int i = 0;
    while (i < n) {
        int j = i;
        while (j < n && s[j] != ' ') {
            ++j;
        }
        reverse(s.begin() + i, s.begin() + j);
        i = j + 1;
    }

    cout << s << '\n';
    return 0;
}
