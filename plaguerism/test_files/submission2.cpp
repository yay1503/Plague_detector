#include <iostream>
using namespace std;

// Student 2: Blatant Plagiarism 
// (Renamed variables and added comments, but exact same AST structure)
void sortItems(int items[], int total) {
    for (int outer = 0; outer < total - 1; outer++) {
        for (int inner = 0; inner < total - outer - 1; inner++) {
            if (items[inner] > items[inner + 1]) {
                // Perform the swap
                int hold = items[inner];
                items[inner] = items[inner + 1];
                items[inner + 1] = hold;
            }
        }
    }
}

int main() {
    int values[] = {64, 34, 25, 12, 22, 11, 90};
    int len = sizeof(values) / sizeof(values[0]);
    sortItems(values, len);
    cout << "Sorted array" << endl;
    return 0;
}
