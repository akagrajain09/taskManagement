const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/response');

// @desc    Get all tasks for logged-in user
// @route   GET /api/v1/tasks
// @access  Private
const getMyTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [tasks, total] = await Promise.all([
      Task.find(filter).skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
      Task.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Tasks fetched.', {
      tasks,
      pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get ALL tasks (admin only)
// @route   GET /api/v1/tasks/all
// @access  Admin
const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().populate('user', 'name email').sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'All tasks fetched.', { tasks });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return sendError(res, 404, 'Task not found.');
    return sendSuccess(res, 200, 'Task fetched.', task);
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/v1/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      user: req.user._id,
    });
    return sendSuccess(res, 201, 'Task created.', task);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!task) return sendError(res, 404, 'Task not found or unauthorized.');
    return sendSuccess(res, 200, 'Task updated.', task);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return sendError(res, 404, 'Task not found or unauthorized.');
    return sendSuccess(res, 200, 'Task deleted.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyTasks, getAllTasks, getTaskById, createTask, updateTask, deleteTask };
