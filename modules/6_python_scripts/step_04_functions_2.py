def find_sum(a, b):
    return a + b

def find_mean(a, b):
    return find_sum(a, b) / 2

def find_max(a, b):
    if a > b:
        return a
    if a < b:
        return b
    else:
        return (a, b)

# change these values a few times and run again
a = 5
b = 3

print(f"Sum: {find_sum(a, b)}")
print(f"Mean: {find_mean(a, b)}")
print(f"Max: {find_max(a, b)}")