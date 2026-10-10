#include <iostream>
#include <string>
#include <string_view>
#include <tree_sitter/api.h>

using namespace std;

// Declare the external C++ language grammar provided by tree-sitter-cpp
extern "C" const TSLanguage *tree_sitter_cpp();

// Recursive function to traverse the AST and build the fingerprinted string
void traverseAndAnonymize(TSNode node, string_view source, string& output) {
    if (ts_node_is_null(node)) return;

    const char* nodeType = ts_node_type(node);
    string typeStr(nodeType);

    // 1. Skip comments entirely
    if (typeStr == "comment") {
        return; 
    }

    uint32_t childCount = ts_node_child_count(node);

    // 2. Base Case: Leaf nodes contain the actual text/tokens
    if (childCount == 0) {
        // If the token is a user-defined name, anonymize it
        if (typeStr == "identifier" || typeStr == "type_identifier" || typeStr == "field_identifier") {
            output += "<ID>";
        } else {
            // Otherwise, it is a structural keyword (if, return, +, {)
            // Extract the exact text from the raw source code
            uint32_t start = ts_node_start_byte(node);
            uint32_t end = ts_node_end_byte(node);
            output += source.substr(start, end - start);
        }
        return;
    }

    // 3. Recursive Step: Traverse all children
    for (uint32_t i = 0; i < childCount; i++) {
        TSNode child = ts_node_child(node, i);
        traverseAndAnonymize(child, source, output);
    }
}

int main() {
    // Example student submission
    string rawCode = R"(
        #include <iostream>
        using namespace std;

        /* This function calculates the sum */
        int calculateSum(int a, int b) {
            int result = a + b; // add a and b
            return result;
        }
    )";

    // Initialize the Tree-sitter parser
    TSParser *parser = ts_parser_new();
    ts_parser_set_language(parser, tree_sitter_cpp());

    // Generate the Abstract Syntax Tree
    TSTree *tree = ts_parser_parse_string(
        parser, 
        NULL, 
        rawCode.c_str(), 
        rawCode.length()
    );

    // Get the root node of the tree
    TSNode rootNode = ts_tree_root_node(tree);

    string tokenizedOutput = "";
    string_view sourceView(rawCode);

    // Traverse the tree to generate the clean string
    traverseAndAnonymize(rootNode, sourceView, tokenizedOutput);

    cout << "--- Tokenized AST Output ---\n" << tokenizedOutput << "\n";

    // Clean up memory
    ts_tree_delete(tree);
    ts_parser_delete(parser);

    return 0;
}