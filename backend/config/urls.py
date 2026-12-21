from django.urls import path

from todos.views import todo_detail, todo_list


urlpatterns = [
    path("api/todos/", todo_list, name="todo-list"),
    path("api/todos/<int:todo_id>/", todo_detail, name="todo-detail"),
]
