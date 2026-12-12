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