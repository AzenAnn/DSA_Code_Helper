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

    Node* first = new Node(1);
    Node* rear = first;
    for (int i = 2; i <= n; i++) {
        rear->next = new Node(i);
        rear = rear->next;
    }
    rear->next = first;  // 首尾相接构成循环单链表

    vector<int> order;
    order.reserve(static_cast<size_t>(n));
    Node* pre = rear;
    for (int remain = n; remain >= 1; remain--) {
        int steps = (m - 1) % remain;
        for (int i = 0; i < steps; i++) {
            pre = pre->next;
        }
        Node* q = pre->next;
        order.push_back(q->data);
        if (remain == 1) {
            delete q;
            break;
        }
        pre->next = q->next;
        delete q;
    }

    for (size_t i = 0; i < order.size(); i++) {
        if (i > 0) cout << ' ';
        cout << order[i];
    }
    cout << '\n';
    return 0;
}
