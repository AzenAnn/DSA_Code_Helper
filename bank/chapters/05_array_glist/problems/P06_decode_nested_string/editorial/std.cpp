// @ds-problem: 05_array_glist/P06_decode_nested_string
#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string S;
    if (!(cin >> S)) return 0;

    vector<int> count_stack;
    vector<string> str_stack;
    string cur;
    int num = 0;
    int cur_depth = 0;
    int max_depth = 0;

    for (char ch : S) {
        if (isdigit(static_cast<unsigned char>(ch))) {
            num = num * 10 + (ch - '0');
        } else if (ch == '[') {
            ++cur_depth;
            max_depth = max(max_depth, cur_depth);
            count_stack.push_back(num);
            str_stack.push_back(move(cur));
            cur.clear();
            num = 0;
        } else if (ch == ']') {
            --cur_depth;
            int repeat = count_stack.back();
            count_stack.pop_back();
            string prev = move(str_stack.back());
            str_stack.pop_back();

            prev.reserve(prev.size() + cur.size() * static_cast<size_t>(repeat));
            for (int r = 0; r < repeat; ++r) {
                prev += cur;
            }
            cur = move(prev);
        } else {
            cur.push_back(ch);
        }
    }

    cout << max_depth << '\n';
    cout << cur << '\n';
    return 0;
}
