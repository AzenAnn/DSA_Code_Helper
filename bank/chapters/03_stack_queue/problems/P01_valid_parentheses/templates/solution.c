// @ds-problem: 03_stack_queue/P01_valid_parentheses
#include <stdio.h>
#include <string.h>

#define MAXN 100005

static char s[MAXN];
static char st[MAXN];

int is_valid(const char *str) {
    /* TODO: 使用顺序栈检验括号序列是否合法 */
    (void)str;
    (void)st;
    return 0;
}

int main(void) {
    int T;
    if (scanf("%d", &T) != 1) return 0;
    while (T--) {
        if (scanf("%100000s", s) != 1) break;
        printf("%s\n", is_valid(s) ? "YES" : "NO");
    }
    return 0;
}
