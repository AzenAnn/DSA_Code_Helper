// @ds-problem: 02_linear_list/P04_josephus_circle
#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int d = 0, Node* n = nullptr) : data(d), next(n) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0, m = 0;
    if (!(cin >> n >> m)) return 0;

    // TODO: 模拟约瑟夫环，按出列顺序输出 1..n（行末无多余空格）
    vector<int> order;
    (void)order;
    return 0;
}
