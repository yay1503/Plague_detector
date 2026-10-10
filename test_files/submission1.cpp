#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
};

void insertFront(Node** head, int newData) {
    Node* newNode = new Node();
    newNode->data = newData;
    newNode->next = (*head);
    (*head) = newNode;
}

int main() {
    Node* head = nullptr;
    insertFront(&head, 10);
    insertFront(&head, 20);
    cout << "Nodes inserted." << endl;
    return 0;
}