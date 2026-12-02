import re
from typing import List, Dict, Any

def generate_automatic_tags(
    keywords: List[Dict[str, Any]],
    entities: List[Dict[str, Any]],
    category: str,
    title: str
) -> List[str]:
    """
    Generate automatic clean hashtags from keywords, named entities, and category.
    """
    tags = set()

    # 1. Add Category Tag
    if category and category != "General / Other":
        cat_tag = re.sub(r'[^a-zA-Z0-9]', '', category)
        if cat_tag:
            tags.add(f"#{cat_tag}")

    # 2. Add Top Entities
    for ent in entities[:5]:
        ent_text = ent.get("text", "")
        clean_tag = re.sub(r'[^a-zA-Z0-9\u0900-\u0D7F]', '', ent_text)
        if 2 < len(clean_tag) < 25:
            # Capitalize each word for CamelCase hashtag
            words = ent_text.split()
            camel = "".join(w.capitalize() for w in words if w.isalnum())
            if camel:
                tags.add(f"#{camel}")

    # 3. Add Top Keywords
    for kw in keywords[:10]:
        kw_text = kw.get("keyword", "")
        words = kw_text.split()
        camel = "".join(w.capitalize() for w in words if any(c.isalnum() for c in w))
        if 2 < len(camel) < 30:
            tags.add(f"#{camel}")

    # Ensure some quality tags
    ordered_tags = list(tags)
    return ordered_tags[:15]
