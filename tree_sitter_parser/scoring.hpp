#include <iostream>
#include <vector>
#include <unordered_set>
#include <unordered_map>
#include <algorithm>
#include <string>

using namespace std;

// Structure to hold the hash and its original byte position in the code
struct Fingerprint {
    uint64_t hash;
    size_t position;
};

// Structure to store exact block match indices for the frontend diff viewer
struct MatchBlock {
    size_t startPos1;
    size_t endPos1;
    size_t startPos2;
    size_t endPos2;
    size_t matchLength;
};

// 1. Jaccard Similarity Calculation
double calculateJaccardSimilarity(const vector<Fingerprint>& file1, const vector<Fingerprint>& file2) {
    unordered_set<uint64_t> hashesFile1;
    
    for (const auto& fp : file1) {
        hashesFile1.insert(fp.hash);
    }

    size_t intersectionCount = 0;
    unordered_set<uint64_t> seenInFile2;

    for (const auto& fp : file2) {
        // Count only unique matching hashes to prevent inflated scores from repeating boilerplate
        if (hashesFile1.find(fp.hash) != hashesFile1.end() && 
            seenInFile2.find(fp.hash) == seenInFile2.end()) {
            intersectionCount++;
            seenInFile2.insert(fp.hash);
        }
    }

    size_t unionCount = hashesFile1.size() + seenInFile2.size() - intersectionCount;
    
    if (unionCount == 0) return 0.0;
    return (static_cast<double>(intersectionCount) / unionCount) * 100.0;
}

// 2. Longest Common Subsequence (LCS) Match Finding
vector<MatchBlock> findLCSBlocks(const vector<Fingerprint>& file1, const vector<Fingerprint>& file2) {
    size_t n = file1.size();
    size_t m = file2.size();
    
    // DP matrix to find the longest continuous matching blocks
    vector<vector<size_t>> dp(n + 1, vector<size_t>(m + 1, 0));
    vector<MatchBlock> matches;
    
    size_t maxLength = 0;
    
    for (size_t i = 1; i <= n; ++i) {
        for (size_t j = 1; j <= m; ++j) {
            if (file1[i - 1].hash == file2[j - 1].hash) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
                
                // Group contiguous matches into blocks
                if (dp[i][j] > maxLength) {
                    MatchBlock block;
                    // Calculate start and end byte positions based on fingerprint index
                    block.startPos1 = file1[i - dp[i][j]].position;
                    block.endPos1 = file1[i - 1].position;
                    block.startPos2 = file2[j - dp[i][j]].position;
                    block.endPos2 = file2[j - 1].position;
                    block.matchLength = dp[i][j];
                    matches.push_back(block);
                }
            }
        }
    }
    
    return matches;
}

// 3. JSON Output Formatting
void outputJSON(const string& file1Name, const string& file2Name, double similarityScore, const vector<MatchBlock>& matchBlocks) {
    cout << "{\n";
    cout << "  \"file1\": \"" << file1Name << "\",\n";
    cout << "  \"file2\": \"" << file2Name << "\",\n";
    cout << "  \"similarity_score\": " << similarityScore << ",\n";
    cout << "  \"matches\": [\n";
    
    for (size_t i = 0; i < matchBlocks.size(); ++i) {
        cout << "    {\n";
        cout << "      \"file1_start\": " << matchBlocks[i].startPos1 << ",\n";
        cout << "      \"file1_end\": " << matchBlocks[i].endPos1 << ",\n";
        cout << "      \"file2_start\": " << matchBlocks[i].startPos2 << ",\n";
        cout << "      \"file2_end\": " << matchBlocks[i].endPos2 << "\n";
        cout << "    }" << (i < matchBlocks.size() - 1 ? "," : "") << "\n";
    }
    
    cout << "  ]\n";
    cout << "}\n";
}