from collections import Counter
import heapq


def _build_huffman_codes(text: str) -> dict[str, str]:
    frequency = Counter(text)
    heap = []
    sequence = 0

    for char, freq in frequency.items():
        heap.append((freq, sequence, char))
        sequence += 1

    heapq.heapify(heap)

    # Handle single-symbol inputs by assigning a one-bit code.
    if len(heap) == 1:
        _, _, char = heap[0]
        return {char: "0"}

    while len(heap) > 1:
        left = heapq.heappop(heap)
        right = heapq.heappop(heap)
        merged = (left[0] + right[0], sequence, (left, right))
        sequence += 1
        heapq.heappush(heap, merged)

    root = heap[0]
    codes: dict[str, str] = {}

    def _walk(node, prefix: str):
        value = node[2]
        if isinstance(value, str):
            codes[value] = prefix or "0"
            return
        left_node, right_node = value
        _walk(left_node, prefix + "0")
        _walk(right_node, prefix + "1")

    _walk(root, "")
    return codes


def build_huffman_codes(text: str) -> dict[str, str]:
    return _build_huffman_codes(text)


def huffman_compress(text: str) -> str:
    if not text:
        return ""

    encoding = _build_huffman_codes(text)
    return "".join(encoding[char] for char in text)


def huffman_decompress(payload: str, codebook: dict[str, str]) -> str:
    if not payload:
        return ""

    reverse = {code: char for char, code in codebook.items()}
    buffer = ""
    output: list[str] = []

    for bit in payload:
        buffer += bit
        if buffer in reverse:
            output.append(reverse[buffer])
            buffer = ""

    if buffer:
        raise ValueError("Invalid Huffman payload")

    return "".join(output)