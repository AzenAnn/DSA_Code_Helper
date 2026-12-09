#include <stdio.h>
#include <stdlib.h>

#ifndef DS_LIST_NODE_DEFINED
#define DS_LIST_NODE_DEFINED
typedef struct ListNode {
    int val;
    struct ListNode* next;
} ListNode;
#endif

#include "solution.c"

int main(void) {
    int n = 0;
    if (scanf("%d", &n) != 1) return 0;

    ListNode dummy;
    dummy.val = 0;
    dummy.next = NULL;
    ListNode* rear = &dummy;

    for (int i = 0; i < n; i++) {
        int x = 0;
        if (scanf("%d", &x) != 1) break;
        ListNode* node = (ListNode*)malloc(sizeof(ListNode));
        if (!node) return 1;
        node->val = x;
        node->next = NULL;
        rear->next = node;
        rear = node;
    }

    ListNode* res = reverseList(dummy.next);
    if (res == NULL) {
        printf("EMPTY\n");
        return 0;
    }

    int steps = 0;
    ListNode* p = res;
    while (p != NULL) {
        if (steps >= n) {
            printf("\nERROR_CYCLE_DETECTED\n");
            return 0;
        }
        if (steps > 0) putchar(' ');
        printf("%d", p->val);
        ListNode* nxt = p->next;
        free(p);
        p = nxt;
        steps++;
    }
    putchar('\n');
    return 0;
}
