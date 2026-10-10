#include <iostream>
#include <vector>

int findIndex(const std::vector<int> &values, int target)
{
    int left = 0;
    int right = static_cast<int>(values.size()) - 1;

    while (left <= right)
    {
        int middle = left + (right - left) / 2;

        if (values[middle] == target)
        {
            return middle;
        }

        if (values[middle] < target)
        {
            left = middle + 1;
        }
        else
        {
            right = middle - 1;
        }
    }

    return -1;
}

int main()
{
    std::vector<int> numbers = {4, 9, 15, 23, 31, 42};
    int target = 23;

    std::cout << findIndex(numbers, target) << '\n';
    return 0;
}
