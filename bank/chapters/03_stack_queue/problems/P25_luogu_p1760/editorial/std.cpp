#include <cstdint>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

string solveHanoiMoves(int n) {
    if (n <= 0) return "0";
    const uint64_t BASE = 1000000000ULL;
    vector<uint32_t> limbs(1, 1);

    auto mulScalar = [&](uint64_t m) {
        uint64_t carry = 0;
        for (size_t i = 0; i < limbs.size(); ++i) {
            uint64_t cur = static_cast<uint64_t>(limbs[i]) * m + carry;
            limbs[i] = static_cast<uint32_t>(cur % BASE);
            carry = cur / BASE;
        }
        while (carry > 0) {
            limbs.push_back(static_cast<uint32_t>(carry % BASE));
            carry /= BASE;
        }
    };

    int rem = n;
    while (rem >= 30) {
        mulScalar(1ULL << 30);
        rem -= 30;
    }
    if (rem > 0) {
        mulScalar(1ULL << rem);
    }

    // Subtract 1 from 2^n (n >= 1 so 2^n >= 2)
    size_t idx = 0;
    while (limbs[idx] == 0) {
        limbs[idx] = static_cast<uint32_t>(BASE - 1);
        ++idx;
    }
    --limbs[idx];
    while (limbs.size() > 1 && limbs.back() == 0) {
        limbs.pop_back();
    }

    ostringstream oss;
    oss << limbs.back();
    for (size_t i = limbs.size() - 1; i > 0; --i) {
        oss << setw(9) << setfill('0') << limbs[i - 1];
    }
    return oss.str();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    cout << solveHanoiMoves(n) << '\n';
    return 0;
}
