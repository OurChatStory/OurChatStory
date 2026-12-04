import math

_SQRT_2 = math.sqrt(2.0)


def zscore(amt):
    mean = 22000
    std = 12000
    z = (amt - mean) / std
    p = 0.5 * (1.0 + math.erf(z / _SQRT_2))
    return z, max(min(p, 0.999999), 0.0001)
