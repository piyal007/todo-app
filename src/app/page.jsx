"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
import { Plus, Edit2, Trash2, Check, X, ListTodo, Loader2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/tasks`);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!newTask.trim()) {
      toast.error("Please enter a task title");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTask }),
      });

      if (response.ok) {
        toast.success("Task added successfully");
        setNewTask("");
        fetchTasks();
      }
    } catch (error) {
      toast.error("Failed to add task");
    }
  };

  const updateTask = async (id) => {
    if (!editingTitle.trim()) {
      toast.error("Please enter a task title");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editingTitle }),
      });

      if (response.ok) {
        toast.success("Task updated successfully");
        setEditingId(null);
        setEditingTitle("");
        fetchTasks();
      }
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const deleteTask = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          toast.success("Task deleted successfully");
          fetchTasks();
        }
      } catch (error) {
        toast.error("Failed to delete task");
      }
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditingTitle(task.title);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-2xl shadow-lg bg-blue-500">
              <ListTodo className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-blue-600">
              Task Manager
            </h1>
          </div>
          <p className="text-gray-600 text-base">Organize your work efficiently</p>
        </div>

        {/* Add Task Card */}
        <Card className="mb-8 shadow-xl border-0 bg-white/80 backdrop-blur">
          <CardHeader className="py-2 bg-blue-50">
            <CardTitle className="flex items-center gap-2 text-gray-800">
              <Plus className="w-5 h-5 shrink-0" />
              <span>Add New Task</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Input
                placeholder="What needs to be done?"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addTask()}
                className="flex-1 py-4 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              <Button 
                onClick={addTask}
                className="py-4 px-16 bg-blue-500 hover:bg-blue-600 shadow-lg hover:shadow-xl transition-all"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Task
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tasks List Card */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
          <CardHeader className="py-2 bg-blue-50">
            <CardTitle className="flex items-center justify-between text-gray-800">
              <span className="flex items-center gap-2">
                <ListTodo className="w-5 h-5 shrink-0" />
                <span>Your Tasks</span>
              </span>
              <span className="text-sm font-normal bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                <p className="text-gray-500 text-lg">Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ListTodo className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-500 text-lg font-medium">No tasks yet</p>
                <p className="text-gray-400 text-sm mt-2">Add your first task to get started</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {tasks.map((task, index) => (
                  <li
                    key={task._id}
                    className="group p-4 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {editingId === task._id ? (
                      <div className="flex gap-2">
                        <Input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyPress={(e) =>
                            e.key === "Enter" && updateTask(task._id)
                          }
                          className="flex-1 h-10 border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                          autoFocus
                        />
                        <Button
                          onClick={() => updateTask(task._id)}
                          size="sm"
                          className="h-10 bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={cancelEdit}
                          variant="outline"
                          size="sm"
                          className="h-10 border-gray-300 hover:bg-gray-100"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-gray-800 font-medium text-base flex-1 min-w-0">
                          {task.title}
                        </span>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            onClick={() => startEdit(task)}
                            variant="outline"
                            size="sm"
                            className="h-9 border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-400"
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            onClick={() => deleteTask(task._id)}
                            variant="outline"
                            size="sm"
                            className="h-9 border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Built with Rust + Next.js + MongoDB</p>
        </div>
      </div>
    </div>
  );
}
