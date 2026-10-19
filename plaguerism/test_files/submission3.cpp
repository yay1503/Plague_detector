#include <iostream>
using namespace std;

// Student 3: Completely Unrelated Code
// (Fibonacci sequence generator)
void printFibonacci(int terms) {
    int t1 = 0, t2 = 1, nextTerm = 0;
    for (int i = 1; i <= terms; ++i) {
        if(i == 1) {
            cout << t1 << ", ";
            continue;
        }
        if(i == 2) {
            cout << t2 << ", ";
            continue;
        }
        nextTerm = t1 + t2;
        t1 = t2;
        t2 = nextTerm;
        cout << nextTerm << ", ";
    }
}

int main() {
    int n = 7;
    cout << "Fibonacci Series: ";
    printFibonacci(n);
    return 0;
}
