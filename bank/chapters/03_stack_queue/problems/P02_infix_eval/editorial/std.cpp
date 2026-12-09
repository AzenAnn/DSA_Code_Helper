// @ds-problem: 03_stack_queue/P02_infix_eval
#include <cctype>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

static stack<long long> nums;
static stack<char> ops;

int prec(char op) {
    if (op == '*' || op == '/') return 2;
    if (op == '+' || op == '-') return 1;
    return 0;
}

void calc() {
    long long b = nums.top();
    nums.pop();
    long long a = nums.top();
    nums.pop();
    char op = ops.top();
    ops.pop();
    if (op == '+') nums.push(a + b);
    else if (op == '-') nums.push(a - b);
    else if (op == '*') nums.push(a * b);
    else nums.push(a / b);
}

long long evalInfix(const string &s) {
    nums = {};
    ops = {};
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == ' ' || c == '\r' || c == '\t') continue;
        if (isdigit(static_cast<unsigned char>(c))) {
            long long v = 0;
            while (i < s.size() && isdigit(static_cast<unsigned char>(s[i]))) {
                v = v * 10 + (s[i++] - '0');
            }
            i--;
            nums.push(v);
        } else if (c == '(') {
            ops.push(c);
        } else if (c == ')') {
            while (ops.top() != '(') calc();
            ops.pop();
        } else {
            while (!ops.empty() && prec(ops.top()) >= prec(c)) calc();
            ops.push(c);
        }
    }
    while (!ops.empty()) calc();
    return nums.top();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    if (!(cin >> T)) return 0;
    string line;
    getline(cin, line);
    while (T--) {
        getline(cin, line);
        cout << evalInfix(line) << '\n';
    }
    return 0;
}
