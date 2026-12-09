# 第 7 章 图

> **机试编译约定**：学校 OJ 使用 C++17（`g++`）且**禁止使用 `<bits/stdc++.h>`**，本章全部模板均严格按需引入标准头文件。
> **数据结构约定**：顶点默认从 `1` 到 `n` 编号（数组开 `MAXN = N + 5`）。**网（带权图）的邻接矩阵：对角线 `a[i][i] = 0`，没有边必须存 `INF = INT_MAX / 2`**（绝不能存 `0`，且除以 2 是为了防止 `INF + INF` 或 `dist + w` 溢出成负数）。

---

## 一、考点清单

| 知识点 ID | 核心考点 | 考频 | 典型题型 |
| :--- | :--- | :---: | :--- |
| `K07-01` | 图的存储（邻接矩阵 / `vector` 邻接表）与 DFS / BFS 遍历 | ★★★★★ | 建图与无向图双边、DFS/BFS 序列、连通分量计数、判环与二分图 |
| `K07-02` | 最小生成树（Prim / Kruskal）与并查集 | ★★★★★ | 稠密图 Prim、稀疏图 Kruskal + 路径压缩并查集、图不连通判定 |
| `K07-03` | 最短路径（Dijkstra / 堆优化 Dijkstra / Floyd） | ★★★★★ | 非负权单源最短路与路径还原、多源最短路、不可达处理 |
| `K07-04` | 有向无环图（DAG）拓扑排序、判环与关键路径 | ★★★★★ | Kahn 队列/栈拓扑排序、有向图判环（`seq.size() < n`）、AOE 关键路径 |

---

## 二、必背代码模板

### 1. 邻接矩阵与 `vector` 邻接表建图

> 头文件：`#include <algorithm>`、`#include <climits>`、`#include <iostream>`、`#include <utility>`、`#include <vector>`

```cpp
#include <algorithm>
#include <climits>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

const int MAXN = 505;
const int INF = INT_MAX / 2;            // 没有边；除以 2 防止 dist + w 溢出

int n, m;
int a[MAXN][MAXN];                      // 邻接矩阵：a[i][i] = 0，无边为 INF
vector<pair<int, int>> adj[MAXN];       // vector 邻接表：adj[u] = {(v, w), ...}

// 读入 n m 与 m 条带权边 (u, v, w)；directed=false 时为无向图
void readWeightedGraph(bool directed) {
    cin >> n >> m;
    for (int i = 1; i <= n; i++) {
        adj[i].clear();
        for (int j = 1; j <= n; j++)
            a[i][j] = (i == j ? 0 : INF);
    }
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        a[u][v] = min(a[u][v], w);      // 有重边时保留较小的权值
        adj[u].push_back({v, w});
        if (!directed) {
            a[v][u] = min(a[v][u], w);
            adj[v].push_back({u, w});
        }
    }
}
```

---

### 2. DFS / BFS 与连通分量计数

> 头文件：`#include <cstring>`、`#include <queue>`、`#include <vector>`

```cpp
#include <cstring>
#include <queue>
#include <vector>
using namespace std;

const int MAXN = 100005;
vector<int> g[MAXN];
bool visited[MAXN];

void dfs(int u, vector<int> &comp) {
    visited[u] = true;
    comp.push_back(u);
    for (int v : g[u]) {
        if (!visited[v]) dfs(v, comp);
    }
}

void bfs(int s, vector<int> &seq) {
    queue<int> q;
    visited[s] = true;                  // 入队时立即标记，避免重复入队
    q.push(s);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        seq.push_back(u);
        for (int v : g[u]) {
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
}

// 非连通图全图遍历：统计连通分量个数（孤立顶点也算一个连通分量）
int countComponents(int n) {
    memset(visited, 0, sizeof(bool) * (n + 1));
    int count = 0;
    for (int i = 1; i <= n; i++) {
        if (!visited[i]) {
            count++;
            vector<int> comp;
            dfs(i, comp);
        }
    }
    return count;
}
```

---

### 3. 并查集（路径压缩：递归与非递归版）

> 头文件：`#include <vector>`

```cpp
const int MAXN = 200005;
int fa[MAXN];                           // fa[x] == x 说明 x 是集合代表（根）

void dsuInit(int n) {
    for (int i = 1; i <= n; i++) fa[i] = i;
}

// 递归路径压缩
int findRoot(int x) {
    return fa[x] == x ? x : fa[x] = findRoot(fa[x]);
}

// 非递归路径压缩（n 很大、防爆栈时用）
int findIter(int x) {
    int root = x;
    while (fa[root] != root) root = fa[root];
    while (fa[x] != root) {
        int nxt = fa[x];
        fa[x] = root;
        x = nxt;
    }
    return root;
}

bool unite(int x, int y) {
    int rx = findRoot(x), ry = findRoot(y);
    if (rx == ry) return false;         // 已在同一集合，加边会成环
    fa[rx] = ry;
    return true;
}
```

---

### 4. Prim 最小生成树（邻接矩阵，$O(n^2)$）

> 头文件：`#include <climits>`

```cpp
// 适用于稠密图；邻接矩阵 w[i][j] 无边为 INF，对角线为 0
int lowcost[MAXN], nearvex[MAXN];       // nearvex[i] = -1 表示 i 已并入生成树

long long Prim(int n, int s) {
    for (int i = 1; i <= n; i++) {
        lowcost[i] = a[s][i];
        nearvex[i] = s;
    }
    nearvex[s] = -1;
    long long total = 0;
    for (int k = 1; k < n; k++) {       // 选 n - 1 条边
        int v = 0, mn = INF;
        for (int j = 1; j <= n; j++) {
            if (nearvex[j] != -1 && lowcost[j] < mn) {
                v = j;
                mn = lowcost[j];
            }
        }
        if (v == 0) return -1;          // 图不连通
        total += lowcost[v];
        nearvex[v] = -1;                // v 加入生成树
        for (int j = 1; j <= n; j++) {  // 用 v 更新树外各顶点到树的最小边权
            if (nearvex[j] != -1 && a[v][j] < lowcost[j]) {
                lowcost[j] = a[v][j];
                nearvex[j] = v;
            }
        }
    }
    return total;
}
```

---

### 5. Kruskal 最小生成树（边集 + 并查集，$O(m \log m)$）

> 头文件：`#include <algorithm>`、`#include <vector>`

```cpp
#include <algorithm>
#include <vector>
using namespace std;

struct Edge {
    int u, v, w;
};

long long Kruskal(int n, vector<Edge> &edges) {
    sort(edges.begin(), edges.end(),
         [](const Edge &x, const Edge &y) { return x.w < y.w; });
    dsuInit(n);
    long long total = 0;
    int cnt = 0;
    for (const auto &e : edges) {
        if (unite(e.u, e.v)) {
            total += e.w;
            if (++cnt == n - 1) break;
        }
    }
    return cnt == n - 1 ? total : -1;   // 选够 n - 1 条边才说明图连通（n=1 时 0==0 返回 0）
}
```

---

### 6. 邻接矩阵 Dijkstra（含路径还原，$O(n^2)$）

> 头文件：`#include <climits>`、`#include <iostream>`

```cpp
#include <climits>
#include <iostream>
using namespace std;

bool final_[MAXN];                      // 是否已确定最短路
int dist[MAXN];                         // 源点到 k 的当前最短距离
int pre[MAXN];                          // 最短路径上 k 的前驱，-1 表示无前驱

void Dijkstra(int n, int s) {
    for (int j = 1; j <= n; j++) {
        final_[j] = false;
        dist[j] = a[s][j];
        pre[j] = (a[s][j] < INF ? s : -1);
    }
    dist[s] = 0;
    pre[s] = -1;                        // 源点前驱必须为 -1，防止 printPath 死循环
    final_[s] = true;

    for (int i = 1; i < n; i++) {
        int m = -1, mn = INF;
        for (int k = 1; k <= n; k++) {
            if (!final_[k] && dist[k] < mn) {
                mn = dist[k];
                m = k;
            }
        }
        if (m == -1) break;             // 剩余顶点均不可达
        final_[m] = true;
        for (int j = 1; j <= n; j++) {
            if (!final_[j] && a[m][j] < INF && dist[m] + a[m][j] < dist[j]) {
                dist[j] = dist[m] + a[m][j];
                pre[j] = m;
            }
        }
    }
}

void printPath(int k) {
    if (pre[k] != -1) {
        printPath(pre[k]);
        cout << "->";
    }
    cout << k;
}
```

---

### 7. 堆优化 Dijkstra（稀疏图，$O((n + m) \log m)$）

> 头文件：`#include <climits>`、`#include <functional>`、`#include <queue>`、`#include <utility>`、`#include <vector>`

```cpp
#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

// 使用 long long 防止路径总权值溢出 32 位 int
vector<long long> dijkstraHeap(int n, int s, const vector<vector<pair<int, int>>> &graph) {
    const long long LINF = LLONG_MAX;
    vector<long long> d(n + 1, LINF);
    vector<bool> done(n + 1, false);
    using P = pair<long long, int>;     // (距离, 顶点)，距离放 first！
    priority_queue<P, vector<P>, greater<P>> pq;

    d[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [du, u] = pq.top();
        pq.pop();
        if (done[u]) continue;          // 跳过已出队确定最短路的过时状态
        done[u] = true;
        for (const auto &e : graph[u]) {
            int v = e.first, w = e.second;
            if (du + w < d[v]) {
                d[v] = du + w;
                pq.push({d[v], v});
            }
        }
    }
    return d;                           // d[v] == LLONG_MAX 表示不可达
}
```

---

### 8. Floyd 多源最短路（含路径还原，$O(n^3)$）

> 头文件：`#include <iostream>`

```cpp
int A[MAXN][MAXN], Path[MAXN][MAXN];

void Floyd(int n) {
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= n; j++) {
            A[i][j] = a[i][j];
            Path[i][j] = -1;            // -1 表示 i 直达 j，不经中间点
        }
    }
    for (int k = 1; k <= n; k++)        // 中转点 k 必须在最外层！
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++)
                if (A[i][k] < INF && A[k][j] < INF && A[i][k] + A[k][j] < A[i][j]) {
                    A[i][j] = A[i][k] + A[k][j];
                    Path[i][j] = k;
                }
}

void printMid(int i, int j) {
    int k = Path[i][j];
    if (k == -1) return;
    printMid(i, k);
    cout << ' ' << k;
    printMid(k, j);
}
```

---

### 9. Kahn 队列拓扑排序与判环

> 头文件：`#include <queue>`、`#include <vector>`

```cpp
#include <queue>
#include <vector>
using namespace std;

// 返回合法拓扑序；若返回长度 < n，说明有向图中存在环
vector<int> topoSort(int n, const vector<vector<int>> &dag, vector<int> indeg) {
    queue<int> q;
    for (int i = 1; i <= n; i++) {
        if (indeg[i] == 0) q.push(i);
    }
    vector<int> seq;
    seq.reserve(n);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        seq.push_back(u);
        for (int v : dag[u]) {
            if (--indeg[v] == 0) q.push(v);
        }
    }
    return seq;                         // 若 (int)seq.size() < n 则有环
}
```

---

## 三、高频易错点清单

1. **网的无边初始化为 0**：带权图邻接矩阵无边必须置为 `INF = INT_MAX / 2`（对角线置 `0`），若置 `0` 会被 Prim / Dijkstra 误判为权值 0 的边。
2. **`INF` 取 `INT_MAX` 导致加法溢出**：`INF + w` 会溢出为负数从而错误松弛；必须取 `INT_MAX / 2` 或在松弛前判 `< INF`，大数据最短路距离应开 `long long`。
3. **无向图漏加反向边**：建无向图时 `(u, v)` 和 `(v, u)` 两个方向都要加；若用链式前向星，边数组要开 `2 * m`。
4. **BFS 标记时机错误**：必须在**入队时**立即置 `visited[v] = true`，若出队时才标记会导致同一顶点重复入队引发 TLE/MLE。
5. **非连通图只搜一次**：遍历全图必须枚举 `1..n` 每个未访问顶点作为起点；孤立顶点也算一个连通分量；两次遍历之间别忘清空 `visited`。
6. **并查集合并对象错误**：必须合并根结点 `fa[find(x)] = find(y)`，不能直接写 `fa[x] = y`；别忘初始化 `fa[i] = i`。
7. **Kruskal 漏判不连通与 `n = 1`**：最终必须检查已选边数 `cnt == n - 1` 才说明连通；当 `n = 1` 时需 0 条边即连通，MST 权值和为 `0`。
8. **Dijkstra 三大坑**：
   - 不能处理**负权边**；
   - 堆优化版本 `pair<long long, int>` 必须把**距离放 `first`、顶点放 `second`**，并用小根堆 `greater<>`；出队时必须跳过已确定（`done[u]` 或 `du > d[u]`）的过时记录；
   - 路径还原时源点前驱 `pre[s]` 必须设为 `-1`，否则递归死循环。
9. **Floyd 循环顺序写反**：中转点 `k` 必须放在**最外层循环**。
10. **拓扑排序漏判环**：队列清空后必须检查 `seq.size() < n`，一旦不足 `n` 个顶点即存在有向环（含自环），应按题意输出 `-1`。
