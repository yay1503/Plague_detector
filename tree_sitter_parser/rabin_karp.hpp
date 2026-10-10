#ifndef RABIN_KARP_HPP
#define RABIN_KARP_HPP

#include <vector>
#include <string>

using namespace std;

class RabinKarp {
private:
    const long long MOD = 1000000007;
    const long long BASE = 31;

public:
    vector<long long> computeRollingHashes(const string& text, int k) {
        vector<long long> hashes;
        int n = text.length();
        if (n < k) return hashes;

        long long currentHash = 0;
        long long highestPower = 1;

        for (int i = 0; i < k - 1; i++) {
            highestPower = (highestPower * BASE) % MOD;
        }

        for (int i = 0; i < k; i++) {
            currentHash = (currentHash * BASE + text[i]) % MOD;
        }
        hashes.push_back(currentHash);

        for (int i = k; i < n; i++) {
            long long oldCharContribution = (text[i - k] * highestPower) % MOD;
            currentHash = (currentHash - oldCharContribution + MOD) % MOD;
            currentHash = (currentHash * BASE + text[i]) % MOD;
            hashes.push_back(currentHash);
        }

        return hashes;
    }
};

#endif