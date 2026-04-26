"""
Synthetic dataset builder for the compression recommendation model.

Generates diverse text samples and benchmarks each one against all
compression algorithms to find the true best performer. Uses targeted
generators per label class with oversampling to achieve a balanced dataset.
"""

import csv
import random
import string
from collections import Counter

from app.services.feature_service import extract_features
from app.services.compression_service import benchmark_compression


SUPPORTED_ALGORITHMS = ["rle", "huffman", "lzw", "lz78", "shannon_fano"]
TRAINING_LABELS = ["rle", "huffman", "lzw", "lz78"]

SAMPLES_PER_LABEL = 250
MAX_ATTEMPTS_PER_LABEL = 3000


# ---------------------------------------------------------------------------
# Generators biased for RLE (needs runs of identical characters)
# ---------------------------------------------------------------------------

def repetitive_sample():
    char = random.choice(string.ascii_lowercase)
    return char * random.randint(20, 200)

def alternating_sample():
    a, b = random.sample(string.ascii_lowercase, 2)
    return (a + b) * random.randint(20, 120)

def run_burst_sample():
    parts = []
    for _ in range(random.randint(3, 10)):
        parts.append(random.choice(string.ascii_lowercase) * random.randint(5, 40))
    return "".join(parts)

def short_skewed_sample():
    alphabet = random.choice(["a", "ab", "aaab", "aabb", "aaaa"])
    return "".join(random.choices(alphabet, k=random.randint(4, 20)))


# ---------------------------------------------------------------------------
# Generators biased for Huffman (short, moderate diversity, skewed freq)
# ---------------------------------------------------------------------------

def huffman_skew_sample():
    # 2-4 chars with very skewed distribution, short length
    n_chars = random.randint(2, 4)
    alphabet = random.sample(string.ascii_lowercase, n_chars)
    weights = sorted([random.randint(1, 10) for _ in range(n_chars)], reverse=True)
    # Must be short so LZ78 dictionary doesn't help
    length = random.randint(6, 20)
    return "".join(random.choices(alphabet, weights=weights, k=length))

def huffman_tiny_sample():
    return random.choice(string.ascii_lowercase) * random.randint(2, 6) + random.choice("bcde")

def huffman_pair_sample():
    a, b = random.sample(string.ascii_lowercase, 2)
    # Non-repeating mix so RLE doesn't win, short so LZ78 doesn't win
    return "".join(random.choices([a, b], weights=[3, 1], k=random.randint(8, 18)))


# ---------------------------------------------------------------------------
# Generators biased for LZW (high entropy, high diversity)
# ---------------------------------------------------------------------------

def lzw_random_sample():
    chars = string.ascii_letters + string.digits
    return "".join(random.choices(chars, k=random.randint(20, 60)))

def lzw_symbol_mix():
    chars = string.printable.strip()
    return "".join(random.choices(chars, k=random.randint(30, 80)))

def lzw_short_random():
    return "".join(random.choices(string.ascii_lowercase, k=random.randint(8, 25)))


# ---------------------------------------------------------------------------
# Generators biased for LZ78 (structured, repeated patterns, longer text)
# ---------------------------------------------------------------------------

def word_pattern_sample():
    words = ["compression", "machine", "learning", "entropy", "adaptive",
             "benchmark", "algorithm", "dataset", "feature", "pipeline"]
    return " ".join(random.choices(words, k=random.randint(20, 80)))

def whitespace_sample():
    words = ["adaptive", "compression", "pipeline", "training", "model",
             "feature", "benchmark", "prediction", "entropy", "system"]
    lines = []
    for _ in range(random.randint(4, 12)):
        lines.append(" ".join(random.choices(words, k=random.randint(8, 24))))
    return "\n".join(lines)

def numeric_sample():
    rows = []
    for _ in range(random.randint(5, 15)):
        rows.append(",".join(str(random.randint(0, 9999)) for _ in range(random.randint(6, 20))))
    return "\n".join(rows)

def code_like_sample():
    tokens = ["def", "return", "if", "else", "for", "while", "class", "import"]
    lines = []
    for _ in range(random.randint(5, 14)):
        indent = "    " * random.randint(0, 3)
        lines.append(f"{indent}{random.choice(tokens)} {' '.join(random.choices(tokens, k=random.randint(3, 10)))}")
    return "\n".join(lines)

def log_like_sample():
    levels = ["INFO", "WARN", "ERROR", "DEBUG"]
    modules = ["auth", "db", "api", "cache", "queue"]
    messages = ["request processed", "connection ok", "timeout", "cache miss", "retry"]
    lines = []
    for _ in range(random.randint(6, 20)):
        lines.append(f"[{random.choice(levels)}] {random.choice(modules)}: {random.choice(messages)}")
    return "\n".join(lines)

def repeated_word_sample():
    word = random.choice(["compression", "adaptive", "benchmark", "learning"])
    return " ".join([word] * random.randint(8, 30))

def patterned_repeat_sample():
    pattern = random.choice(["ab", "abc", "abcd", "word", "data"])
    return pattern * random.randint(5, 30)

def structured_pattern_sample():
    base = ["adaptive compression is useful", "model selection matters",
            "entropy guides the choice", "benchmarks are reproducible"]
    return " | ".join(random.choices(base, k=random.randint(4, 10)))

def json_like_sample():
    keys = ["id", "name", "value", "status", "type"]
    values = ["active", "pending", "closed", "null", "42"]
    entries = []
    for _ in range(random.randint(3, 10)):
        pairs = ", ".join(f'"{random.choice(keys)}": "{random.choice(values)}"' for _ in range(random.randint(2, 5)))
        entries.append("{" + pairs + "}")
    return "[" + ",\n".join(entries) + "]"

def markdown_like_sample():
    headers = ["# Intro", "## Methods", "### Results"]
    words = ["the", "data", "shows", "improvement", "model", "compression"]
    lines = []
    for h in random.sample(headers, k=min(3, len(headers))):
        lines.append(h)
        for _ in range(random.randint(2, 5)):
            lines.append(" ".join(random.choices(words, k=random.randint(6, 15))))
        lines.append("")
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Generator registry per target label
# ---------------------------------------------------------------------------

def target_generators(label: str):
    if label == "rle":
        return [repetitive_sample, alternating_sample, run_burst_sample, short_skewed_sample]
    if label == "huffman":
        return [huffman_skew_sample, huffman_tiny_sample, huffman_pair_sample]
    if label == "lzw":
        return [lzw_random_sample, lzw_symbol_mix, lzw_short_random]
    # lz78
    return [word_pattern_sample, whitespace_sample, numeric_sample,
            code_like_sample, log_like_sample, repeated_word_sample,
            patterned_repeat_sample, structured_pattern_sample,
            json_like_sample, markdown_like_sample]


# ---------------------------------------------------------------------------
# Dataset generation
# ---------------------------------------------------------------------------

def build_example_row(text: str):
    features = extract_features(text)
    metrics, winner = benchmark_compression(text)
    row = {
        "text": text,
        "sample_type": "generated",
        "source_length": len(text),
        "line_count": text.count("\n") + 1 if text else 0,
        **features,
        "best_algorithm": winner,
    }
    for alg in SUPPORTED_ALGORITHMS:
        m = metrics[alg]
        row[f"{alg}_compression_ratio"] = m["compression_ratio"]
        row[f"{alg}_compressed_size"] = m["compressed_size"]
    return row


def build_dataset():
    random.seed(42)
    rows = []

    for label in TRAINING_LABELS:
        accepted = 0
        attempts = 0
        generators = target_generators(label)

        while accepted < SAMPLES_PER_LABEL and attempts < MAX_ATTEMPTS_PER_LABEL:
            attempts += 1
            gen = random.choice(generators)
            text = gen()
            if not text or len(text) < 2:
                continue
            row = build_example_row(text)
            if row["best_algorithm"] != label:
                continue
            row["sample_type"] = getattr(gen, "__name__", "lambda")
            row["target_label"] = label
            rows.append(row)
            accepted += 1

        print(f"  {label}: {accepted}/{SAMPLES_PER_LABEL} samples ({attempts} attempts)")

    output_path = "training_data/generated_dataset.csv"
    with open(output_path, "w", newline="") as f:
        fieldnames = list(rows[0].keys()) if rows else []
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    dist = Counter(r["best_algorithm"] for r in rows)
    print(f"\nDataset saved: {len(rows)} samples → {output_path}")
    print(f"Distribution: {dict(dist)}")


if __name__ == "__main__":
    build_dataset()