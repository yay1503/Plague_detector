#ifndef SCORING_HPP
#define SCORING_HPP

#include <iostream>
#include <vector>
#include <unordered_set>
#include <unordered_map>
#include <algorithm>
#include <string>

using namespace std;

// Structure to store exact block match indices
struct MatchBlock
{
    size_t startPos1;
    size_t endPos1;
    size_t startPos2;
    size_t endPos2;
    size_t matchLength;
};

// Structure to store the comparison results between two specific files
struct PairResult 
{
    string file1Name;
    string file2Name;
    double similarityScore;
    vector<MatchBlock> matchBlocks;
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
vector<MatchBlock> findLCSBlocks(const vector<Fingerprint> &file1, const vector<Fingerprint> &file2)
{
    size_t n = file1.size();
    size_t m = file2.size();

    vector<vector<size_t>> dp(n + 1, vector<size_t>(m + 1, 0));
    vector<MatchBlock> matches;

    const size_t MIN_MATCH_LENGTH = 5;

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

    for (size_t i = 1; i <= n; ++i)
    {
        for (size_t j = 1; j <= m; ++j)
        {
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

// 3. Multi-File JSON Output Formatting
void outputMultiJSON(double overallScore, const vector<PairResult> &results)
{
    cout << "{\n";
    cout << "  \"overall_score\": " << overallScore << ",\n";
    cout << "  \"pair_comparisons\": [\n";

    for (size_t k = 0; k < results.size(); ++k)
    {
        const auto& res = results[k];
        cout << "    {\n";
        cout << "      \"file1\": \"" << res.file1Name << "\",\n";
        cout << "      \"file2\": \"" << res.file2Name << "\",\n";
        cout << "      \"similarity_score\": " << res.similarityScore << ",\n";
        cout << "      \"similarity_label\": \"" << similarityLabel(res.similarityScore) << "\",\n";
        cout << "      \"matches\": [\n";

        for (size_t i = 0; i < res.matchBlocks.size(); ++i)
        {
            cout << "        {\n";
            cout << "          \"file1_start\": " << res.matchBlocks[i].startPos1 << ",\n";
            cout << "          \"file1_end\": " << res.matchBlocks[i].endPos1 << ",\n";
            cout << "          \"file2_start\": " << res.matchBlocks[i].startPos2 << ",\n";
            cout << "          \"file2_end\": " << res.matchBlocks[i].endPos2 << "\n";
            cout << "        }" << (i < res.matchBlocks.size() - 1 ? "," : "") << "\n";
        }

        cout << "      ]\n";
        cout << "    }" << (k < results.size() - 1 ? "," : "") << "\n";
    }

    cout << "  ]\n";
    cout << "}\n";
}

#endif