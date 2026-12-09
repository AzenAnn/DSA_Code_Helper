#include <iostream>
#include <string>

using namespace std;

char buildPost(const string& s, int l, int r, string& out) {
    if (l == r) {
        char ch = (s[l] == '0') ? 'B' : 'I';
        out.push_back(ch);
        return ch;
    }
    int mid = l + (r - l) / 2;
    char lc = buildPost(s, l, mid, out);
    char rc = buildPost(s, mid + 1, r, out);
    char cur = (lc == rc && lc != 'F') ? lc : 'F';
    out.push_back(cur);
    return cur;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    string s;
    if (!(cin >> n >> s)) {
        return 0;
    }

    string ans;
    ans.reserve(s.size() * 2);
    buildPost(s, 0, static_cast<int>(s.size()) - 1, ans);
    cout << ans << '\n';
    return 0;
}
