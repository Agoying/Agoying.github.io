#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)
#define PII pair<long long, int>

const int N = 1e6 + 10;
int n, m, h[N], w[N], e[N], ne[N], idx, s;
long long dist[N];
bool st[N];
const long long INF = 0x3f3f3f3f3f3f3f3fLL;

struct Node{
    int to;
    int dis;
    bool operator < (const Node &s) const{
        return dis > s.dis;
    }
};
long long dijkstra(){
    memset(dist, 0x3f, sizeof dist);
    dist[s] = 0;
    priority_queue<PII, vector<PII>, greater<PII>> heap;
    heap.push({0, s});
    while (heap.size()){
        auto t = heap.top();
        heap.pop();
        int ver = t.second, distance = t.first;
        
        if (st[ver]) continue;
        st[ver] = true;
        for (int i = h[ver]; i != -1; i = ne[i]){
            int j = e[i];
            if (dist[j] > dist[ver] + w[i]){
                dist[j] = dist[ver] + w[i];
                heap.push({dist[j], j});
            }
        }
    }
    if (dist[n] >= INF / 2) return -1;
    return dist[n];
}

signed main(){
    IOS;
    
    cin >> n >> m >> s;
    memset(h, -1, sizeof h);
    idx = 0;
    
    for(int i = 1; i <= m; i++){
        int u, v, weight;
        cin >> u >> v >> weight;
        e[idx] = v, ne[idx] = h[u], w[idx] = weight, h[u] = idx++;
    }

    dijkstra();
    for(int i = 1; i <= n; i++){
        if(dist[i] >= INF / 2){
            cout << (1LL << 31) - 1 << " ";
        }else{
            cout << dist[i] << " ";
        }
    }
    cout << endl;
    return 0;
}
