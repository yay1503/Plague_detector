#ifndef WINNOWING_HPP
#define WINNOWING_HPP

#include <vector>
#include <deque>

using namespace std;

struct Fingerprint {
    long long hashValue;
    int position;
};

class Winnowing {
public:
    vector<Fingerprint> generateFingerprints(const vector<long long>& hashes, int windowSize) {
        vector<Fingerprint> fingerprints;
        if (hashes.empty() || windowSize <= 0) return fingerprints;

        deque<int> dq;
        int n = hashes.size();
        int lastAddedPosition = -1;

        for (int i = 0; i < n; ++i) {
            if (!dq.empty() && dq.front() <= i - windowSize) {
                dq.pop_front();
            }
            while (!dq.empty() && hashes[dq.back()] >= hashes[i]) {
                dq.pop_back();
            }
            dq.push_back(i);

            if (i >= windowSize - 1) {
                int minIndex = dq.front();
                long long minHash = hashes[minIndex];

                if (minIndex != lastAddedPosition) {
                    fingerprints.push_back(Fingerprint{static_cast<uint64_t>(minHash), static_cast<size_t>(minIndex)});
                    lastAddedPosition = minIndex;
                }
            }
        }

        return fingerprints;
    }
};

#endif