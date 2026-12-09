// @ds-problem: 04_string/P13_lc557_reverse_words_in_a_str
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

    // TODO: 反转每个单词中的字符并输出
    cout << s << '\n';
    return 0;
}
