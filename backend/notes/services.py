from notes.models import Category

DEFAULT_CATEGORIES = (
    {"name": "Random Thoughts", "color": "#FDE68A"},
    {"name": "School", "color": "#BFDBFE"},
    {"name": "Personal", "color": "#FBCFE8"},
)


def seed_default_categories(user) -> list[Category]:
    created = []
    for item in DEFAULT_CATEGORIES:
        category, _ = Category.objects.get_or_create(
            user=user,
            name=item["name"],
            defaults={"color": item["color"]},
        )
        created.append(category)
    return created
