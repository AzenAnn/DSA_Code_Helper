// @ds-problem: 00_basics/P03_count_word_match
#include <cctype>
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string raw_word, article;
    if (!getline(cin, raw_word)) return 0;
    getline(cin, article);

    // 去除目标词中可能残留的空白或 '\r'
    string target;
    for (char c : raw_word) {
        if (!isspace(static_cast<unsigned char>(c))) {
            target.push_back(static_cast<char>(tolower(static_cast<unsigned char>(c))));
        }
    }
    if (!article.empty() && article.back() == '\r') {
        article.pop_back();
    }

    const size_t n = article.size();
    const size_t m = target.size();
    long long count = 0;
    long long first_pos = -1;

    size_t i = 0;
    while (i < n) {
        while (i < n && article[i] == ' ') {
            ++i;
        }
        if (i >= n) break;
        size_t start = i;
        while (i < n && article[i] != ' ') {
            ++i;
        }
        if (i - start == m) {
            bool match = true;
            for (size_t k = 0; k < m; ++k) {
                char ch = static_cast<char>(tolower(static_cast<unsigned char>(article[start + k])));
                if (ch != target[k]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                ++count;
                if (first_pos == -1) {
                    first_pos = static_cast<long long>(start);
                }
            }
        }
    }

    if (count == 0) {
        cout << -1 << '\n';
    } else {
        cout << count << ' ' << first_pos << '\n';
    }
    return 0;
}
