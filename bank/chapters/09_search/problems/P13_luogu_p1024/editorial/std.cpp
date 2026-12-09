#include <cmath>
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

static double eval_poly(double a, double b, double c, double d, double x) {
    return ((a * x + b) * x + c) * x + d;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    double a = 0.0, b = 0.0, c = 0.0, d = 0.0;
    if (!(cin >> a >> b >> c >> d)) {
        return 0;
    }

    const double EPS = 1e-7;
    vector<double> roots;
    for (int i = -100; i < 100; i++) {
        double l = static_cast<double>(i);
        double r = static_cast<double>(i + 1);
        double fl = eval_poly(a, b, c, d, l);
        double fr = eval_poly(a, b, c, d, r);

        if (fabs(fl) < EPS) {
            roots.push_back(l);
        } else if (fl * fr < 0.0) {
            for (int iter = 0; iter < 100; iter++) {
                double mid = 0.5 * (l + r);
                double fm = eval_poly(a, b, c, d, mid);
                if (fl * fm <= 0.0) {
                    r = mid;
                } else {
                    l = mid;
                    fl = fm;
                }
            }
            roots.push_back(0.5 * (l + r));
        }
    }
    if (fabs(eval_poly(a, b, c, d, 100.0)) < EPS) {
        roots.push_back(100.0);
    }

    cout << fixed << setprecision(2);
    for (size_t i = 0; i < roots.size(); i++) {
        double val = roots[i];
        if (fabs(val) < 0.005) {
            val = 0.0;
        }
        if (i > 0) {
            cout << ' ';
        }
        cout << val;
    }
    cout << '\n';
    return 0;
}
