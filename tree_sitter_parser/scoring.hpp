#ifndef SCORING_HPP
#define SCORING_HPP

#include <iostream>
#include <vector>
#include <unordered_set>
#include <unordered_map>
#include <algorithm>
#include <string>

using namespace std;

// Structure to store exact block match indices for the frontend diff viewer
struct MatchBlock
{
    size_t startPos1;
    size_t endPos1;
    size_t startPos2;
    size_t endPos2;
    size_t matchLength;
};

// 1. Jaccard Similarity Calculation
double calculateJaccardSimilarity(const vector<Fingerprint> &file1, const vector<Fingerprint> &file2)
{
    unordered_set<long long> hashesFile1;
    unordered_set<long long> hashesFile2;

    for (const auto &fp : file1)
    {
        hashesFile1.insert(fp.hashValue);
    }

    for (const auto &fp : file2)
    {
        hashesFile2.insert(fp.hashValue);
    }

    size_t intersectionCount = 0;
    for (long long hash : hashesFile1)
    {
        if (hashesFile2.find(hash) != hashesFile2.end())
        {
            intersectionCount++;
        }
    }

    size_t unionCount = hashesFile1.size() + hashesFile2.size() - intersectionCount;

    if (unionCount == 0)
        return 0.0;
    return (static_cast<double>(intersectionCount) / unionCount) * 100.0;
}

string similarityLabel(double score)
{
    if (score >= 80.0)
        return "very high similarity";
    if (score >= 50.0)
        return "high similarity";
    if (score >= 25.0)
        return "moderate similarity";
    return "low similarity";
}

// 2. Longest Common Subsequence (LCS) Match Finding
// 2. Longest Common Subsequence (LCS) Match Finding
vector<MatchBlock> findLCSBlocks(const vector<Fingerprint> &file1, const vector<Fingerprint> &file2)
{
    size_t n = file1.size();
    size_t m = file2.size();

    // DP matrix to find the longest continuous matching blocks
    vector<vector<size_t>> dp(n + 1, vector<size_t>(m + 1, 0));
    vector<MatchBlock> matches;

    // Filter out random collisions by requiring at least 5 contiguous matching fingerprints
    const size_t MIN_MATCH_LENGTH = 5;

    // Step A: Build the matrix
    for (size_t i = 1; i <= n; ++i)
    {
        for (size_t j = 1; j <= m; ++j)
        {
            if (file1[i - 1].hashValue == file2[j - 1].hashValue)
            {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            }
        }
    }

    // Step B: Extract only the maximal blocks
    for (size_t i = 1; i <= n; ++i)
    {
        for (size_t j = 1; j <= m; ++j)
        {
            // Check if we reached the end of a contiguous matching sequence
            if (dp[i][j] >= MIN_MATCH_LENGTH &&
                (i == n || j == m || file1[i].hashValue != file2[j].hashValue))
            {

                MatchBlock block;
                block.startPos1 = file1[i - dp[i][j]].position;
                block.endPos1 = file1[i - 1].position;
                block.startPos2 = file2[j - dp[i][j]].position;
                block.endPos2 = file2[j - 1].position;
                block.matchLength = dp[i][j];
                matches.push_back(block);
            }
        }
    }

    return matches;
}

// 3. JSON Output Formatting
void outputJSON(const string &file1Name, const string &file2Name, double similarityScore, const vector<MatchBlock> &matchBlocks)
{
    cout << "{\n";
    cout << "  \"file1\": \"" << file1Name << "\",\n";
    cout << "  \"file2\": \"" << file2Name << "\",\n";
    cout << "  \"similarity_score\": " << similarityScore << ",\n";
    cout << "  \"similarity_label\": \"" << similarityLabel(similarityScore) << "\",\n";
    cout << "  \"matches\": [\n";

    for (size_t i = 0; i < matchBlocks.size(); ++i)
    {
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

#endif