#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <string_view>
#include <tree_sitter/api.h>
#include "rabin_karp.hpp"
#include "winnowing.hpp"
#include "scoring.hpp"

using namespace std;

// Declare the external C++ language grammar
extern "C" const TSLanguage *tree_sitter_cpp();

// 1. File Ingestion
string readFileIntoString(const string &filePath)
{
    ifstream fileStream(filePath);
    if (!fileStream.is_open())
    {
        cerr << "Error: Could not open or find file at " << filePath << "\n";
        return "";
    }
    stringstream buffer;
    buffer << fileStream.rdbuf();
    fileStream.close();
    return buffer.str();
}

// 2. Tree-Sitter Traversal and Anonymization
void traverseAndAnonymize(TSNode node, string_view source, string &output)
{
    if (ts_node_is_null(node))
        return;

    const char *nodeType = ts_node_type(node);
    string typeStr(nodeType);

    if (typeStr == "comment")
        return;

    uint32_t childCount = ts_node_child_count(node);

    if (childCount == 0)
    {
        if (typeStr == "identifier" || typeStr == "type_identifier" || typeStr == "field_identifier")
        {
            output += "<ID>";
        }
        else
        {
            uint32_t start = ts_node_start_byte(node);
            uint32_t end = ts_node_end_byte(node);
            output += source.substr(start, end - start);
        }
        return;
    }

    for (uint32_t i = 0; i < childCount; i++)
    {
        TSNode child = ts_node_child(node, i);
        traverseAndAnonymize(child, source, output);
    }
}

// 3. Main Execution Pipeline
int main(int argc, char *argv[])
{

    if (argc < 3) {
        cerr << "Usage: " << argv[0] << " <file1.cpp> <file2.cpp>\n";
        return 1;
    }

    string filePath = argv[1];
    string fileContent = readFileIntoString(filePath);

    if (fileContent.empty())
    {
        return 1; // Exit if file read failed
    }

    cout << "Successfully ingested file: " << filePath << "\n";

    // Initialize the Tree-sitter parser
    TSParser *parser = ts_parser_new();
    ts_parser_set_language(parser, tree_sitter_cpp());

    // Generate the AST from the ingested file content
    TSTree *tree = ts_parser_parse_string(
        parser,
        NULL,
        fileContent.c_str(),
        fileContent.length());

    TSNode rootNode = ts_tree_root_node(tree);

    string tokenizedOutput = "";
    string_view sourceView(fileContent);

    // Traverse the tree to generate the structural string
    traverseAndAnonymize(rootNode, sourceView, tokenizedOutput);

    cout << "\n--- Tokenized Output ---\n"
         << tokenizedOutput << "\n";

    // Generate rolling hashes for k-character windows.
    RabinKarp rabinKarp;
    const int k = 5;
    vector<long long> hashes =
        rabinKarp.computeRollingHashes(tokenizedOutput, k);

    cout << "\n--- Rabin-Karp Hashes ---\n";
    for (size_t i = 0; i < hashes.size(); ++i)
    {
        cout << "Position " << i << ": " << hashes[i] << '\n';
    }

    // Select representative hashes from each rolling-hash window.
    Winnowing winnowing;
    const int windowSize = 4;
    vector<Fingerprint> fingerprints =
        winnowing.generateFingerprints(hashes, windowSize);

    cout << "\n--- Winnowing Fingerprints ---\n";
    for (const Fingerprint &fingerprint : fingerprints)
    {
        cout << "Hash: " << fingerprint.hashValue
             << ", Position: " << fingerprint.position << '\n';
    }

    // 1. Save File 1's fingerprints
    vector<Fingerprint> file1Fingerprints = fingerprints;

    // 2. Process File 2
    string file2Path = argv[2]; 
    string file2Content = readFileIntoString(file2Path);

    if (file2Content.empty()) {
        cerr << "Error: Could not read second file.\n";
        return 1;
    }

    TSTree *tree2 = ts_parser_parse_string(parser, NULL, file2Content.c_str(), file2Content.length());
    string tokenizedOutput2 = "";
    traverseAndAnonymize(ts_tree_root_node(tree2), string_view(file2Content), tokenizedOutput2);

    vector<long long> hashes2 = rabinKarp.computeRollingHashes(tokenizedOutput2, k);
    vector<Fingerprint> file2Fingerprints = winnowing.generateFingerprints(hashes2, windowSize);

    // 3. Scoring & JSON Output
    // 3. Scoring & JSON Output
    double jaccardScore = calculateJaccardSimilarity(file1Fingerprints, file2Fingerprints);
    vector<MatchBlock> matches = findLCSBlocks(file1Fingerprints, file2Fingerprints);

    // Print the final percentage clearly to the terminal
    cout << "\n========================================\n";
    cout << "FINAL PLAGIARISM SCORE: " << jaccardScore << "%\n";
    cout << "========================================\n";

    cout << "\n--- Final JSON Output ---\n";
    outputJSON(argv[1], argv[2], jaccardScore, matches);

    // 4. Clean up memory for both trees
    ts_tree_delete(tree);
    ts_tree_delete(tree2);
    ts_parser_delete(parser);

    return 0;
}