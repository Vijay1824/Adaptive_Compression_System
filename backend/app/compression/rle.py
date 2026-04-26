def rle_compress(text: str) -> str:
    if not text:
        return ""

    compressed = []
    count = 1

    for i in range(1, len(text)):
        if text[i] == text[i - 1]:
            count += 1
        else:
            compressed.append(f"{text[i - 1]}{count}")
            count = 1

    compressed.append(f"{text[-1]}{count}")

    return "".join(compressed)


def rle_decompress(payload: str) -> str:
    if not payload:
        return ""

    output: list[str] = []
    i = 0

    while i < len(payload):
        char = payload[i]
        i += 1

        if i >= len(payload) or not payload[i].isdigit():
            raise ValueError("Invalid RLE payload format")

        count_start = i
        while i < len(payload) and payload[i].isdigit():
            i += 1

        count = int(payload[count_start:i])
        output.append(char * count)

    return "".join(output)