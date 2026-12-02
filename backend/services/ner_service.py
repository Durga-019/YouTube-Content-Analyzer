import re
from typing import List, Dict, Any, Tuple
from collections import Counter
import nltk

def extract_named_entities(text: str, max_items: int = 30) -> List[Dict[str, Any]]:
    """
    Extract Named Entities using NLTK ne_chunk, POS tagging, and entity pattern recognizers.
    Supports PERSON, ORGANIZATION, GPE (Location), DATE, PRODUCT, and MONEY.
    """
    if not text or len(text.strip()) < 10:
        return []

    # Limit text length to first 12,000 chars for NER efficiency
    sample_text = text[:12000]
    
    entities: List[Tuple[str, str]] = []

    try:
        sentences = nltk.sent_tokenize(sample_text)
        for sent in sentences:
            tokens = nltk.word_tokenize(sent)
            tagged = nltk.pos_tag(tokens)
            tree = nltk.ne_chunk(tagged)
            
            for subtree in tree:
                if hasattr(subtree, 'label'):
                    entity_label = subtree.label()
                    entity_text = " ".join([leaf[0] for leaf in subtree.leaves()])
                    
                    # Normalize label names
                    if entity_label in ("GPE", "LOCATION", "FACILITY"):
                        mapped_label = "LOCATION"
                    elif entity_label in ("ORGANIZATION",):
                        mapped_label = "ORGANIZATION"
                    elif entity_label in ("PERSON",):
                        mapped_label = "PERSON"
                    elif entity_label in ("DATE", "TIME"):
                        mapped_label = "DATE"
                    else:
                        mapped_label = entity_label
                        
                    if len(entity_text) > 1 and not entity_text.lower() in ("youtube", "video", "subscribe", "channel"):
                        entities.append((entity_text, mapped_label))
    except Exception:
        pass

    # Pattern recognition for Dates (e.g. 2024, 15 August 1947, Jan 2023, 10th of May)
    date_matches = re.findall(r'\b(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*|\d{4})\b', sample_text)
    for dm in date_matches:
        if len(dm) >= 4:
            entities.append((dm, "DATE"))

    # Pattern recognition for tech products / acronyms (e.g. GPT-4, iPhone, React, AI, NLP, Python)
    product_matches = re.findall(r'\b(?:GPT-[34o]|ChatGPT|iPhone|Android|Python|JavaScript|React|TypeScript|FastAPI|NodeJS|TensorFlow|PyTorch|Gemini|Claude|Llama)\b', sample_text, re.IGNORECASE)
    for pm in product_matches:
        entities.append((pm.strip(), "PRODUCT"))

    if not entities:
        return []

    # Count occurrences and aggregate
    entity_counter = Counter(entities)
    
    results: List[Dict[str, Any]] = []
    for (ent_text, label), count in entity_counter.most_common(max_items):
        results.append({
            "text": ent_text,
            "label": label,
            "count": count
        })

    return results
