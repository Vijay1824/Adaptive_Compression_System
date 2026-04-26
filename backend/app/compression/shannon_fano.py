from collections import Counter


def _split_index(items: list[tuple[str, int]]) -> int:
    total = sum(freq for _, freq in items)
    running = 0
    best_index = 1
    best_delta = total

    for i in range(1, len(items)):
        running += items[i - 1][1]
        delta = abs((total - running) - running)
        if delta < best_delta:
            best_delta = delta
            best_index = i

    return best_index


def _assign_codes(items: list[tuple[str, int]], prefix: str, codes: dict[str, str]) -> None:
    if len(items) == 1:
        symbol, _ = items[0]
        codes[symbol] = prefix or "0"
        return

    split = _split_index(items)
    _assign_codes(items[:split], prefix + "0", codes)
    _assign_codes(items[split:], prefix + "1", codes)


def shannon_fano_compress(text: str) -> str:
    if not text:
        return ""

    freq_items = sorted(Counter(text).items(), key=lambda x: x[1], reverse=True)
    codes: dict[str, str] = {}
    _assign_codes(freq_items, "", codes)
    return "".join(codes[ch] for ch in text)


def build_shannon_fano_codes(text: str) -> dict[str, str]:
    if not text:
        return {}
    freq_items = sorted(Counter(text).items(), key=lambda x: x[1], reverse=True)
    codes: dict[str, str] = {}
    _assign_codes(freq_items, "", codes)
    return codes


def shannon_fano_decompress(payload: str, codebook: dict[str, str]) -> str:
    if not payload:
        return ""

    reverse = {code: char for char, code in codebook.items()}
    output: list[str] = []
    buffer = ""

    for bit in payload:
        buffer += bit
        if buffer in reverse:
            output.append(reverse[buffer])
            buffer = ""

    if buffer:
        raise ValueError("Invalid Shannon-Fano payload")

    return "".join(output)