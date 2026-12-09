// @ds-problem: 03_stack_queue/P06_circular_queue_ops
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class CircularQueue {
private:
    vector<int> buf;
    int cap;
    int head;
    int tail;

public:
    explicit CircularQueue(int k) : buf(k + 1, 0), cap(k + 1), head(0), tail(0) {}

    bool enqueue(int x) {
        // TODO: 若未满则入队返回 true，否则返回 false
        (void)x;
        return false;
    }

    bool dequeue() {
        // TODO: 若非空则出队返回 true，否则返回 false
        return false;
    }

    int front() const {
        // TODO: 返回队头元素，空队列返回 -1
        return -1;
    }

    int rear() const {
        // TODO: 返回队尾元素，空队列返回 -1
        return -1;
    }

    int size() const {
        // TODO: 返回当前队列元素个数
        return (tail - head + cap) % cap;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k, q;
    if (!(cin >> k >> q)) return 0;
    CircularQueue cq(k);
    while (q--) {
        string op;
        cin >> op;
        if (op == "ENQUEUE") {
            int x;
            cin >> x;
            cout << (cq.enqueue(x) ? "OK" : "FULL") << '\n';
        } else if (op == "DEQUEUE") {
            cout << (cq.dequeue() ? "OK" : "EMPTY") << '\n';
        } else if (op == "FRONT") {
            cout << cq.front() << '\n';
        } else if (op == "REAR") {
            cout << cq.rear() << '\n';
        } else if (op == "SIZE") {
            cout << cq.size() << '\n';
        }
    }
    return 0;
}
