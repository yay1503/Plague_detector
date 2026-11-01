#include <iostream>
#include <fstream>
#include <sstream>
#include <string>

using namespace std;

// Function to read the entire contents of a file into a string buffer
string readFileIntoString(const string& filePath) {
    ifstream fileStream(filePath);
    
    if (!fileStream.is_open()) {
        cerr << "Error: Could not open or find file at " << filePath << "\n";
        return "";
    }

    // Read the file buffer into a stringstream
    stringstream buffer;
    buffer << fileStream.rdbuf();
    
    fileStream.close();
    return buffer.str();
}

int main(int argc, char* argv[]) {
    if (argc < 2) {
        cerr << "Usage: " << argv[0] << " <path_to_cpp_file>\n";
        return 1;
    }

    string filePath = argv[1];
    string fileContent = readFileIntoString(filePath);
    
    if (!fileContent.empty()) {
        cout << "Successfully ingested file: " << filePath << "\n";
        cout << "Total characters read: " << fileContent.length() << "\n";
        
        // The fileContent string is now ready to be passed to the Tokenizer/Preprocessor
    }
    
    return 0;
}