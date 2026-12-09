#include <cctype>
#include <iostream>
#include <stack>
#include <string>
#include <vector>
using namespace std;

struct Token {
    bool isOp;
    char op;
    long long val;
};

int precedence(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    if (op == '^') return 3;
    return 0;
}

long long intPow(long long base, long long exp) {
    long long res = 1;
    while (exp > 0) {
        if (exp & 1) res *= base;
        base *= base;
        exp >>= 1;
    }
    return res;
}

long long applyOp(long long a, long long b, char op) {
    switch (op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': return intPow(a, b);
        default: return 0;
    }
}

void printTokens(const vector<Token> &tokens) {
    for (size_t i = 0; i < tokens.size(); ++i) {
        if (i > 0) cout << ' ';
        if (tokens[i].isOp) {
            cout << tokens[i].op;
        } else {
            cout << tokens[i].val;
        }
    }
    cout << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string expr;
    if (!(cin >> expr)) return 0;

    vector<Token> rpn;
    stack<char> ops;

    for (char c : expr) {
        if (isdigit(static_cast<unsigned char>(c))) {
            rpn.push_back({false, 0, c - '0'});
        } else if (c == '(') {
            ops.push(c);
        } else if (c == ')') {
            while (!ops.empty() && ops.top() != '(') {
                rpn.push_back({true, ops.top(), 0});
                ops.pop();
            }
            if (!ops.empty()) ops.pop();
        } else {
            int p = precedence(c);
            while (!ops.empty() && ops.top() != '(') {
                int tp = precedence(ops.top());
                if (tp > p || (tp == p && c != '^')) {
                    rpn.push_back({true, ops.top(), 0});
                    ops.pop();
                } else {
                    break;
                }
            }
            ops.push(c);
        }
    }
    while (!ops.empty()) {
        if (ops.top() != '(') {
            rpn.push_back({true, ops.top(), 0});
        }
        ops.pop();
    }

    printTokens(rpn);

    while (rpn.size() > 1) {
        size_t pos = 0;
        while (pos < rpn.size() && !rpn[pos].isOp) {
            ++pos;
        }
        long long res = applyOp(rpn[pos - 2].val, rpn[pos - 1].val, rpn[pos].op);
        rpn[pos - 2] = {false, 0, res};
        rpn.erase(rpn.begin() + static_cast<ptrdiff_t>(pos - 1),
                  rpn.begin() + static_cast<ptrdiff_t>(pos + 1));
        printTokens(rpn);
    }

    return 0;
}
