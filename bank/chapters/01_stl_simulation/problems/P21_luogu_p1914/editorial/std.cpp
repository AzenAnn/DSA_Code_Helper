#include <iostream>
#include <string>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    long long n = 0;
    string s;
    if (!(cin >> n >> s)) return 0;

    int shift = static_cast<int>(n % 26);
    for (char &c : s) {
        c = static_cast<char>('a' + (c - 'a' + shift) % 26);
    }
    cout << s << '\n';
    return 0;
}
