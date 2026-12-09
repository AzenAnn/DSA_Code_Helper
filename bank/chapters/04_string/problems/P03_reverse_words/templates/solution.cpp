// @ds-problem: 04_string/P03_reverse_words
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T = 0;
    if (!(cin >> T)) return 0;
    string dummy;
    getline(cin, dummy);

    for (int i = 0; i < T; ++i) {
        string line;
        getline(cin, line);
        // TODO: 提取单词并逆序以单个空格连接输出；若无单词则输出 EMPTY
        (void)line;
    }
    return 0;
}
