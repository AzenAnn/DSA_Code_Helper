// @ds-problem: 04_string/P04_string_compression
#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string S;
    if (!(cin >> S)) return 0;

    string compressed;
    compressed.reserve(S.size());

    size_t n = S.size();
    size_t i = 0;
    while (i < n) {
        size_t j = i;
        while (j < n && S[j] == S[i]) {
            ++j;
        }
        compressed.push_back(S[i]);
        compressed += to_string(j - i);
        i = j;
    }

    if (compressed.size() < S.size()) {
        cout << compressed << '\n';
    } else {
        cout << S << '\n';
    }
    return 0;
}
