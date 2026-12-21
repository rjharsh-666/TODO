import json

from django.test import TestCase

from .models import Todo


class TodoApiTests(TestCase):
    def test_create_and_list_todos(self):
        response = self.client.post(
            "/api/todos/",
            data=json.dumps({"title": "  Buy milk  "}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["title"], "Buy milk")
        self.assertFalse(response.json()["completed"])

        list_response = self.client.get("/api/todos/")
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.json()), 1)

    def test_rejects_empty_title(self):
        response = self.client.post(
            "/api/todos/",
            data=json.dumps({"title": "  "}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(Todo.objects.count(), 0)

    def test_update_and_delete_todo(self):
        todo = Todo.objects.create(title="Read a book")
        update_response = self.client.patch(
            f"/api/todos/{todo.id}/",
            data=json.dumps({"completed": True}),
            content_type="application/json",
        )

        self.assertEqual(update_response.status_code, 200)
        self.assertTrue(update_response.json()["completed"])

        delete_response = self.client.delete(f"/api/todos/{todo.id}/")
        self.assertEqual(delete_response.status_code, 200)
        self.assertFalse(Todo.objects.filter(id=todo.id).exists())

    def test_missing_todo_returns_not_found(self):
        response = self.client.patch(
            "/api/todos/999/",
            data=json.dumps({"completed": True}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 404)
