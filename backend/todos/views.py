import json
import json.decoder

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Todo


def serialize_todo(todo):
    return {
        "id": todo.id,
        "title": todo.title,
        "completed": todo.completed,
        "created_at": todo.created_at.isoformat(),
    }


def parse_json_body(request):
    try:
        data = json.loads(request.body)
    except (json.decoder.JSONDecodeError, UnicodeDecodeError):
        return None, JsonResponse({"error": "Request body must be valid JSON."}, status=400)

    if not isinstance(data, dict):
        return None, JsonResponse({"error": "Request body must be a JSON object."}, status=400)
    return data, None


@csrf_exempt
@require_http_methods(["GET", "POST"])
def todo_list(request):
    if request.method == "GET":
        return JsonResponse([serialize_todo(todo) for todo in Todo.objects.all()], safe=False)

    data, error = parse_json_body(request)
    if error:
        return error

    title = data.get("title")
    if not isinstance(title, str) or not title.strip():
        return JsonResponse({"error": "A non-empty title is required."}, status=400)

    todo = Todo.objects.create(title=title.strip()[:200])
    return JsonResponse(serialize_todo(todo), status=201)


@csrf_exempt
@require_http_methods(["PATCH", "DELETE"])
def todo_detail(request, todo_id):
    try:
        todo = Todo.objects.get(id=todo_id)
    except Todo.DoesNotExist:
        return JsonResponse({"error": "Todo not found."}, status=404)

    if request.method == "DELETE":
        todo.delete()
        return JsonResponse({}, status=200)

    data, error = parse_json_body(request)
    if error:
        return error

    if "completed" in data:
        if not isinstance(data["completed"], bool):
            return JsonResponse({"error": "Completed must be a boolean."}, status=400)
        todo.completed = data["completed"]

    if "title" in data:
        title = data["title"]
        if not isinstance(title, str) or not title.strip():
            return JsonResponse({"error": "Title must be a non-empty string."}, status=400)
        todo.title = title.strip()[:200]

    if not data.keys() & {"completed", "title"}:
        return JsonResponse({"error": "Provide a title or completed value to update."}, status=400)

    todo.save()
    return JsonResponse(serialize_todo(todo))
