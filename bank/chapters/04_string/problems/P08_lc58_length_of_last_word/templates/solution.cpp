// @ds-problem: 04_string/P08_lc58_length_of_last_word
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!getline(cin, s)) return 0;
    if (!s.empty() && s.back() == '\r') s.pop_back();

    // TODO: 逆向跳过尾随空格并统计最后一个单词的长度
    (void)s;
    return 0;
}
