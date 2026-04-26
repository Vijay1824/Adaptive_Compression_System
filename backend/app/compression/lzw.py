def lzw_compress(text: str):
    if not text:
        return []

    dictionary = {chr(i): i for i in range(256)}

    current = ""
    compressed = []

    code = 256

    for char in text:
        combined = current + char

        if combined in dictionary:
            current = combined
        else:
            compressed.append(dictionary[current])
            dictionary[combined] = code
            code += 1
            current = char

    if current:
        compressed.append(dictionary[current])

    return compressed


def lzw_decompress(codes: list[int]) -> str:
    if not codes:
        return ""

    dictionary = {i: chr(i) for i in range(256)}
    next_code = 256

    previous = dictionary[codes[0]]
    output = [previous]

    for code in codes[1:]:
        if code in dictionary:
            entry = dictionary[code]
        elif code == next_code:
            entry = previous + previous[0]
        else:
            raise ValueError("Invalid LZW payload")

        output.append(entry)
        dictionary[next_code] = previous + entry[0]
        next_code += 1
        previous = entry

    return "".join(output)