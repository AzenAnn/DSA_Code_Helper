// @ds-problem: 01_stl_simulation/P05_simplify_unix_path
#include <iostream>
#include <string>
#include <vector>
using namespace std;

static string simplifyPath(const string& path) {
    vector<string> stk;
    const size_t n = path.size();
    size_t i = 0;
    while (i < n) {
        while (i < n && path[i] == '/') {
            ++i;
        }
        if (i >= n) break;
        size_t start = i;
        while (i < n && path[i] != '/') {
            ++i;
        }
        string token = path.substr(start, i - start);
        if (token == ".") {
            continue;
        } else if (token == "..") {
            if (!stk.empty()) {
                stk.pop_back();
            }
        } else {
            stk.push_back(move(token));
        }
    }

    if (stk.empty()) {
        return "/";
    }
    string res;
    size_t total = 0;
    for (const string& dir : stk) {
        total += 1 + dir.size();
    }
    res.reserve(total);
    for (const string& dir : stk) {
        res.push_back('/');
        res.append(dir);
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    while (T--) {
        string path;
        cin >> path;
        cout << simplifyPath(path) << '\n';
    }
    return 0;
}
