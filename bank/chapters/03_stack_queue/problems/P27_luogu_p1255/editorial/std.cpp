#include <cstdint>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

static const uint32_t BASE = 1000000000U;

vector<uint32_t> addBig(const vector<uint32_t> &a, const vector<uint32_t> &b) {
    const size_t n = a.size() > b.size() ? a.size() : b.size();
    vector<uint32_t> c;
    c.reserve(n + 1);
    uint64_t carry = 0;
    for (size_t i = 0; i < n || carry; ++i) {
        uint64_t cur = carry;
        if (i < a.size()) cur += a[i];
        if (i < b.size()) cur += b[i];
        c.push_back(static_cast<uint32_t>(cur % BASE));
        carry = cur / BASE;
    }
    return c;
}

string countStairsBig(int n) {
    if (n <= 0) return "0";
    if (n == 1) return "1";
    if (n == 2) return "2";
    vector<uint32_t> a(1, 1), b(1, 2);
    for (int i = 3; i <= n; ++i) {
        vector<uint32_t> c = addBig(a, b);
        a = std::move(b);
        b = std::move(c);
    }
    ostringstream oss;
    oss << b.back();
    for (size_t i = b.size() - 1; i > 0; --i) {
        oss << setw(9) << setfill('0') << b[i - 1];
    }
    return oss.str();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << countStairsBig(n) << '\n';
    return 0;
}
