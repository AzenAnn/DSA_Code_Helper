// @ds-problem: 02_linear_list/P23_lc1290_convert_binary_number
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x = 0, ListNode* nxt = nullptr) : val(x), next(nxt) {}
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n = 0;
    if (!(cin >> n)) return 0;

    // TODO: 尾插法建立单链表，并一次遍历计算对应的十进制整数（注意使用 long long）
    (void)n;
    return 0;
}
