from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from notes.models import Category, Note
from notes.services import DEFAULT_CATEGORIES

User = get_user_model()


class AuthAndNotesAPITests(APITestCase):
    def test_register_seeds_categories_and_returns_tokens(self):
        response = self.client.post(
            "/api/auth/register/",
            {"email": "ada@example.com", "password": "password123"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["email"], "ada@example.com")

        user = User.objects.get(email="ada@example.com")
        categories = list(Category.objects.filter(user=user).values_list("name", flat=True))
        self.assertEqual(categories, [c["name"] for c in DEFAULT_CATEGORIES])

    def test_login_and_note_crud(self):
        register = self.client.post(
            "/api/auth/register/",
            {"email": "grace@example.com", "password": "password123"},
            format="json",
        )
        access = register.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        categories = self.client.get("/api/categories/")
        self.assertEqual(categories.status_code, status.HTTP_200_OK)
        self.assertEqual(len(categories.data), 3)
        self.assertTrue(all(c["note_count"] == 0 for c in categories.data))

        created = self.client.post("/api/notes/", {}, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        note_id = created.data["id"]
        self.assertEqual(created.data["title"], "")
        self.assertEqual(created.data["category"]["name"], "Random Thoughts")

        patched = self.client.patch(
            f"/api/notes/{note_id}/",
            {
                "title": "Hello",
                "content": "World",
                "category_id": categories.data[1]["id"],
            },
            format="json",
        )
        self.assertEqual(patched.status_code, status.HTTP_200_OK)
        self.assertEqual(patched.data["title"], "Hello")
        self.assertEqual(patched.data["content"], "World")
        self.assertEqual(patched.data["category"]["name"], "School")

        listed = self.client.get("/api/notes/")
        self.assertEqual(len(listed.data), 1)

        filtered = self.client.get(f"/api/notes/?category={categories.data[1]['id']}")
        self.assertEqual(len(filtered.data), 1)

        filtered_empty = self.client.get(f"/api/notes/?category={categories.data[2]['id']}")
        self.assertEqual(len(filtered_empty.data), 0)

        counts = self.client.get("/api/categories/")
        school = next(c for c in counts.data if c["name"] == "School")
        self.assertEqual(school["note_count"], 1)

    def test_cannot_use_another_users_category(self):
        user_a = self.client.post(
            "/api/auth/register/",
            {"email": "a@example.com", "password": "password123"},
            format="json",
        )
        user_b = self.client.post(
            "/api/auth/register/",
            {"email": "b@example.com", "password": "password123"},
            format="json",
        )
        other_category = Category.objects.filter(user__email="a@example.com").first()

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {user_b.data['access']}")
        response = self.client.post(
            "/api/notes/",
            {"category_id": other_category.id},
            format="json",
        )
        # create endpoint ignores invalid foreign category via filter → falls back or 400
        # Explicit patch with foreign category must fail validation
        own_note = self.client.post("/api/notes/", {}, format="json")
        bad_patch = self.client.patch(
            f"/api/notes/{own_note.data['id']}/",
            {"category_id": other_category.id},
            format="json",
        )
        self.assertEqual(bad_patch.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(Note.objects.filter(user__email="b@example.com").exists())
        self.assertEqual(user_a.status_code, status.HTTP_201_CREATED)
