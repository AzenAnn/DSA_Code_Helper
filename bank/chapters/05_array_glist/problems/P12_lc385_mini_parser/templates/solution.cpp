// @ds-problem: 05_array_glist/P12_lc385_mini_parser
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct NestedInteger {
    bool isInt = false;
    int val = 0;
    vector<NestedInteger> list;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;

    // TODO: 解析 s 建立 NestedInteger 结构，并按要求输出 3 行结果
    cout << "0 0 0\nEMPTY\n" << s << '\n';
    return 0;
}
