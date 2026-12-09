// @ds-problem: 00_basics/P03_count_word_match
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string word, article;
    if (!getline(cin, word)) return 0;
    getline(cin, article);

    // TODO: 去除行末可能残留的 '\r'，统一转为小写并按空格扫描独立单词
    (void)word;
    (void)article;

    cout << -1 << '\n';
    return 0;
}
