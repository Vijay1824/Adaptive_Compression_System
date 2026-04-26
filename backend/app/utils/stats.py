from collections import Counter


def repetition_score(text: str) -> float:
    if not text:
        return 0.0

    counts = Counter(text)
    most_common = counts.most_common(1)[0][1]

    return round(most_common / len(text), 4)


def symbol_diversity(text: str) -> float:
    if not text:
        return 0.0

    unique = len(set(text))

    return round(unique / len(text), 4)


def avg_token_length(text: str) -> float:
    tokens = text.split()

    if not tokens:
        return 0.0

    total = sum(len(token) for token in tokens)

    return round(total / len(tokens), 4)