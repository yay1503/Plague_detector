#include <iostream>

// This is a single-line comment.
using namespace std;

/*
 * This is a multi-line comment block.
 * It explains what the function below does.
 */
int addNumbers(int a, int b) {
    // Return the sum
    return a +  b;
}

int main() {
    int x = 10;
    int y = 20;
    
    // Print the result
    cout << "Sum: " << addNumbers(x, y) << endl;
    return 0;
}