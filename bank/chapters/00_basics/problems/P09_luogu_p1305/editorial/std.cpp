#include <array>
#include <iostream>
#include <string>
using namespace std;

array<char, 26> lc, rc;

void preorder(char u, string &out) {
    if (u == '*') return;
    out.push_back(u);
    int idx = u - 'a';
    preorder(lc[idx], out);
    preorder(rc[idx], out);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;
    lc.fill('*');
    rc.fill('*');

    char root = '*';
    for (int i = 0; i < n; ++i) {
        string s;
        cin >> s;
        if (i == 0) root = s[0];
        int idx = s[0] - 'a';
        lc[idx] = s[1];
        rc[idx] = s[2];
    }

    string ans;
    ans.reserve(n);
    preorder(root, ans);
    cout << ans << '\n';
    return 0;
}
