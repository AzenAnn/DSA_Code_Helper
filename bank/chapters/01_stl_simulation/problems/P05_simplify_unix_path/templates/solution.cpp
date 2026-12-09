// @ds-problem: 01_stl_simulation/P05_simplify_unix_path
#include <iostream>
#include <string>
#include <vector>
using namespace std;

string simplifyPath(const string& path) {
    // TODO: 按 '/' 切分 path，使用 vector<string> 当栈处理 "."、".." 和普通目录名
    (void)path;
    return "/";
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
