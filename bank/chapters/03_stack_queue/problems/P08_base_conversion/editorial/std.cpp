// @ds-problem: 03_stack_queue/P08_base_conversion
#include <cstdint>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

static uint64_t charToVal(char c) {
    if (c >= '0' && c <= '9') return static_cast<uint64_t>(c - '0');
    return static_cast<uint64_t>(c - 'A' + 10);
}

static char valToChar(uint64_t v) {
    if (v < 10) return static_cast<char>('0' + v);
    return static_cast<char>('A' + (v - 10));
}

string convertBase(int a, const string &s, int b) {
    uint64_t val = 0;
    uint64_t baseA = static_cast<uint64_t>(a);
    uint64_t baseB = static_cast<uint64_t>(b);
    for (char c : s) {
        val = val * baseA + charToVal(c);
    }
    if (val == 0) return "0";

    stack<char> st;
    while (val > 0) {
        st.push(valToChar(val % baseB));
        val /= baseB;
    }
    string res;
    while (!st.empty()) {
        res.push_back(st.top());
        st.pop();
    }
    return res;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int a, b;
    string s;
    if (!(cin >> a >> s >> b)) return 0;
    cout << convertBase(a, s, b) << '\n';
    return 0;
}
