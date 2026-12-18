#include<bits/stdc++.h>
using namespace std;
#define endl '\n'
#define ll long long
#define IOS ios::sync_with_stdio(false),cin.tie(0),cout.tie(0)
const int MAXN = 1025;
int l[MAXN], r[MAXN];
vector<int> q, z, h;

void Q(int node){
    if(node == 0){
        return;
    }
    q.push_back(node);
    Q(l[node]);
    Q(r[node]);
}       

void Z(int node){
    if(node == 0){
        return;
    }
    Z(l[node]);
    z.push_back(node);
    Z(r[node]);
}

void H(int node){
    if(node == 0){
        return;
    }
    H(l[node]);
    H(r[node]);
    h.push_back(node);
}

int main(){
    IOS;
    int n;
    cin >> n;
    for(int i = 1;i <= n;i++){
        cin >> l[i] >> r[i];
    }
    q.clear();
    z.clear();
    h.clear();
    Q(1);
    Z(1);
    H(1);
    for(int i = 0;i < q.size();i++){
        cout << q[i];
        if(i < q.size() - 1) cout << " ";
    }
    cout << endl;
    for(int i = 0;i < z.size();i++){
        cout << z[i];
        if(i < z.size() - 1) cout << " ";
    }
    cout << endl;
    for(int i = 0;i < h.size();i++){
        cout << h[i];
        if(i < h.size() - 1) cout << " ";
    }
    cout << endl;
    
    return 0;
}
