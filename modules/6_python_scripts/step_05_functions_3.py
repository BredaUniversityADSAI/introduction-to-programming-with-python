# in the previous script
# we had to change the source code
# to run it with different a and b values
# in this script, we will get some user input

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

a = input("Enter a:")
b = input("Enter b:")
a = float(a) # input will give you a string e.g. '5'
b = float(b) # input will give you a string e.g. '3'

print(f"Sum: {find_sum(a, b)}")
print(f"Mean: {find_mean(a, b)}")
print(f"Max: {find_max(a, b)}")


