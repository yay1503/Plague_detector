#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
#include <string_view>
#include <iomanip>
#include <vector>
#include <tree_sitter/api.h>
#include "rabin_karp.hpp"
#include "winnowing.hpp"
#include "scoring.hpp"

using namespace std;

extern "C" const TSLanguage *tree_sitter_cpp();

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

void traverseAndAnonymize(TSNode node, string_view source, string &output)
{
    if (ts_node_is_null(node))
        return;

    const char *nodeType = ts_node_type(node);
    string typeStr(nodeType);

    // STRATEGY 2: Strip Punctuation, Comments, and Boilerplate Syntax
    if (typeStr == "comment" || typeStr == "{" || typeStr == "}" ||
        typeStr == "(" || typeStr == ")" || typeStr == "[" || typeStr == "]" ||
        typeStr == ";" || typeStr == "," || typeStr == "." || typeStr == ":" ||
        typeStr == "preproc_include" || typeStr == "preproc_def" ||
        typeStr == "using_declaration" || typeStr == "primitive_type" ||
        typeStr == "return_statement" || typeStr == "namespace_definition")
    {
        return;
    }

    uint32_t childCount = ts_node_child_count(node);

    if (childCount == 0)
    {
        if (typeStr == "identifier" || typeStr == "type_identifier" || typeStr == "field_identifier")
        {
            if (!output.empty()) output += ' ';
            output += "<ID>";
        }
        else
        {
            uint32_t start = ts_node_start_byte(node);
            uint32_t end = ts_node_end_byte(node);
            if (!output.empty()) output += ' ';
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

// Structure to cache processed fingerprints per file
struct FileData {
    string filename;
    vector<Fingerprint> fingerprints;
};

int main(int argc, char *argv[])
{
    if (argc < 3)
    {
        cerr << "Usage: " << argv[0] << " <file1.cpp> <file2.cpp> ... <fileN.cpp>\n";
        return 1;
    }

    TSParser *parser = ts_parser_new();
    ts_parser_set_language(parser, tree_sitter_cpp());

    RabinKarp rabinKarp;
    Winnowing winnowing;
    
    // STRATEGY 1: Require at least 15 structural tokens in a row to consider it a hashable sequence
    const int k = 15; 
    const int windowSize = 4;

    vector<FileData> parsedFiles;

    // 1. Process all files dynamically
    for (int i = 1; i < argc; ++i) 
    {
        string filePath = argv[i];
        string fileContent = readFileIntoString(filePath);
        
        if (fileContent.empty()) continue; 

        TSTree *tree = ts_parser_parse_string(parser, NULL, fileContent.c_str(), fileContent.length());
        TSNode rootNode = ts_tree_root_node(tree);

        string tokenizedOutput = "";
        traverseAndAnonymize(rootNode, string_view(fileContent), tokenizedOutput);

        vector<long long> hashes = rabinKarp.computeRollingHashes(tokenizedOutput, k);
        vector<Fingerprint> fingerprints = winnowing.generateFingerprints(hashes, windowSize);

        parsedFiles.push_back({filePath, fingerprints});
        
        ts_tree_delete(tree);
    }

    // 2. Compute pairwise similarity and overall score
    vector<PairResult> pairResults;
    double totalScore = 0.0;
    int pairCount = 0;

    for (size_t i = 0; i < parsedFiles.size(); ++i)
    {
        for (size_t j = i + 1; j < parsedFiles.size(); ++j)
        {
            double jaccardScore = calculateJaccardSimilarity(parsedFiles[i].fingerprints, parsedFiles[j].fingerprints);
            double containmentScore = calculateContainmentSimilarity(parsedFiles[i].fingerprints, parsedFiles[j].fingerprints);
            double combinedScore = calculateCombinedSimilarity(jaccardScore, containmentScore);
            vector<MatchBlock> matches = findLCSBlocks(parsedFiles[i].fingerprints, parsedFiles[j].fingerprints);
            
            totalScore += combinedScore;
            pairCount++;
            
            pairResults.push_back({
                parsedFiles[i].filename, 
                parsedFiles[j].filename, 
                jaccardScore,
                containmentScore,
                combinedScore,
                matches
            });
        }
    }

    double overallScore = pairCount > 0 ? (totalScore / pairCount) : 0.0;

    // 3. Print final formatted batch output
    outputMultiJSON(overallScore, pairResults);

    ts_parser_delete(parser);
    return 0;
}