#include <iostream>
#include <vector>

std::vector<bool> markPrimes(int limit)
{
    std::vector<bool> prime(limit + 1, true);

    if (limit >= 0)
    {
        prime[0] = false;
    }
    if (limit >= 1)
    {
        prime[1] = false;
    }

    for (int factor = 2; factor * factor <= limit; ++factor)
    {
        if (!prime[factor])
        {
            continue;
        }

        for (int multiple = factor * factor; multiple <= limit; multiple += factor)
        {
            prime[multiple] = false;
        }
    }

    return prime;
}

int main()
{
    const int limit = 42;
    std::vector<bool> prime = markPrimes(limit);

    for (int value = 2; value <= limit; ++value)
    {
        if (prime[value])
        {
            std::cout << value << ' ';
        }
    }

    std::cout << '\n';
    return 0;
}
