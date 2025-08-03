const Task = require('../models/task.js');

// Get all tasks for the authenticated user
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ message: 'Server error fetching tasks' });
  }
};

// Add a new task for the authenticated user
const addTask = async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Please add a title' });
  }

  try {
    const newTask = new Task({
      title,
      user: req.user.id,
    });

    const savedTask = await newTask.save();
    return res.status(201).json(savedTask);
  } catch (error) {
    console.error('Error adding task:', error);
    return res.status(500).json({ message: 'Server error adding task' });
  }
};

// Update an existing task by ID
const updateTask = async (req, res) => {
  const { title, completed } = req.body;

  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify ownership
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to update this task' });
    }

    task.title = title ?? task.title;
    if (typeof completed === 'boolean') {
      task.completed = completed;
    }

    const updated = await task.save();
    return res.json(updated);
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(500).json({ message: 'Server error updating task' });
  }
};

// Delete a task by ID
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify ownership
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to delete this task' });
    }

    await Task.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Task removed' });
  } catch (error) {
    console.error('Error deleting task:', error);
    return res.status(500).json({ message: 'Server error deleting task' });
  }
};

module.exports = {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
};
