#include <iostream>
#include <string>
#include <vector>
using namespace std;

class MyCircularDeque {
public:
    explicit MyCircularDeque(int k) : cap_(k + 1), buf_(k + 1, 0), front_(0), rear_(0) {}

    bool insertFront(int value) {
        if (isFull()) return false;
        front_ = (front_ - 1 + cap_) % cap_;
        buf_[front_] = value;
        return true;
    }

    bool insertLast(int value) {
        if (isFull()) return false;
        buf_[rear_] = value;
        rear_ = (rear_ + 1) % cap_;
        return true;
    }

    bool deleteFront() {
        if (isEmpty()) return false;
        front_ = (front_ + 1) % cap_;
        return true;
    }

    bool deleteLast() {
        if (isEmpty()) return false;
        rear_ = (rear_ - 1 + cap_) % cap_;
        return true;
    }

    int getFront() const {
        if (isEmpty()) return -1;
        return buf_[front_];
    }

    int getRear() const {
        if (isEmpty()) return -1;
        return buf_[(rear_ - 1 + cap_) % cap_];
    }

    bool isEmpty() const { return front_ == rear_; }

    bool isFull() const { return (rear_ + 1) % cap_ == front_; }

private:
    int cap_;
    vector<int> buf_;
    int front_;
    int rear_;
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int k = 0, q = 0;
    if (!(cin >> k >> q)) return 0;
    MyCircularDeque dq(k);
    for (int i = 0; i < q; i++) {
        string op;
        cin >> op;
        if (op == "insertFront") {
            int x = 0;
            cin >> x;
            cout << (dq.insertFront(x) ? "true\n" : "false\n");
        } else if (op == "insertLast") {
            int x = 0;
            cin >> x;
            cout << (dq.insertLast(x) ? "true\n" : "false\n");
        } else if (op == "deleteFront") {
            cout << (dq.deleteFront() ? "true\n" : "false\n");
        } else if (op == "deleteLast") {
            cout << (dq.deleteLast() ? "true\n" : "false\n");
        } else if (op == "getFront") {
            cout << dq.getFront() << '\n';
        } else if (op == "getRear") {
            cout << dq.getRear() << '\n';
        } else if (op == "isEmpty") {
            cout << (dq.isEmpty() ? "true\n" : "false\n");
        } else if (op == "isFull") {
            cout << (dq.isFull() ? "true\n" : "false\n");
        }
    }
    return 0;
}
