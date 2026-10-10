#include <iostream>
using namespace std;

// Structure for the linked list element
struct ListNode {
    int value;
    ListNode* link;
};

/* 
   This function adds a new element to the beginning of the list.
   It takes a double pointer to prevent pass-by-value issues.
*/
void addAtBeginning(ListNode** start, int val) {
    ListNode* temp = new ListNode();
    temp->value = val;
    temp->link = (*start); // point to current start
    (*start) = temp; // update start to new node
}

int main() {
    ListNode* start = nullptr;
    addAtBeginning(&start, 10);
    addAtBeginning(&start, 20);
    
    cout << "Nodes inserted." << endl;
    
    return 0;
}