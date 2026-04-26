def lz78_compress(text: str) -> list[tuple[int, str]]:
    if not text:
        return []

    dictionary: dict[str, int] = {}
    next_index = 1
    current = ""
    output: list[tuple[int, str]] = []

    for char in text:
        candidate = current + char
        if candidate in dictionary:
            current = candidate
            continue

        prefix_index = dictionary[current] if current else 0
        output.append((prefix_index, char))
        dictionary[candidate] = next_index
        next_index += 1
        current = ""

    if current:
        prefix = current[:-1]
        output.append((dictionary.get(prefix, 0), current[-1]))

    return output


def lz78_decompress(payload: list[tuple[int, str]]) -> str:
    if not payload:
        return ""

    dictionary: dict[int, str] = {0: ""}
    next_index = 1
    output: list[str] = []

    for prefix_index, suffix_char in payload:
        if prefix_index not in dictionary:
            raise ValueError("Invalid LZ78 payload")

        token = dictionary[prefix_index] + suffix_char
        output.append(token)
        dictionary[next_index] = token
        next_index += 1

    return "".join(output)