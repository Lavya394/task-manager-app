const Task = require('../models/Task');
const Project = require('../models/Project');
const AppError = require('../utils/appError');

// 1) Create a new task inside a project (Admin only)
exports.createTask = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, status, dueDate, assignedTo } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return next(new AppError('No project found with that ID', 404));
    }

    // Role-check: Only project admin can create tasks
    if (project.admin.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the Project Admin can create tasks in this project', 403));
    }

    // Edge case: If assignedTo is provided, verify they are a member of this project
    if (assignedTo) {
      const isMember = project.members.includes(assignedTo);
      if (!isMember) {
        return next(new AppError('Assigned user must be a member of this project', 400));
      }
    }

    const newTask = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      project: projectId
    });

    const populatedTask = await Task.findById(newTask._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.status(201).json({
      status: 'success',
      data: {
        task: populatedTask
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2) Get all tasks inside a project (Any project member can view)
exports.getTasksForProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return next(new AppError('No project found with that ID', 404));
    }

    // Auth check: User must be a member or admin
    const isMember = project.members.includes(req.user._id);
    if (!isMember) {
      return next(new AppError('You do not have permission to view tasks in this project', 403));
    }

    const tasks = await Task.find({ project: projectId })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort('dueDate');

    res.status(200).json({
      status: 'success',
      results: tasks.length,
      data: {
        tasks
      }
    });
  } catch (error) {
    next(error);
  }
};

// 3) Update a task (Admin full update, Assigned member status-only update)
exports.updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return next(new AppError('No task found with that ID', 404));
    }

    const project = await Project.findById(task.project);
    if (!project) {
      return next(new AppError('The project associated with this task does not exist', 404));
    }

    const isAdmin = project.admin.toString() === req.user._id.toString();
    const isAssignedMember = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();

    // Check permissions
    if (!isAdmin && !isAssignedMember) {
      return next(new AppError('You do not have permission to edit this task. Only the Admin or the assigned Member can update it.', 403));
    }

    // If member, they can only update "status"
    if (!isAdmin && isAssignedMember) {
      const updates = Object.keys(req.body);
      const isOnlyStatusUpdate = updates.every(field => field === 'status');

      if (!isOnlyStatusUpdate) {
        return next(new AppError('As a project member, you can only update the status of tasks assigned to you.', 403));
      }
    }

    // Admin or assigned member (status-only check passed) can perform update:
    const updatedTask = await Task.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.status(200).json({
      status: 'success',
      data: {
        task: updatedTask
      }
    });
  } catch (error) {
    next(error);
  }
};

// 4) Delete a task (Admin only)
exports.deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return next(new AppError('No task found with that ID', 404));
    }

    const project = await Project.findById(task.project);
    if (!project) {
      return next(new AppError('The project associated with this task does not exist', 404));
    }

    // Role-check: Only project admin can delete tasks
    if (project.admin.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the Project Admin can delete tasks', 403));
    }

    await Task.findByIdAndDelete(id);

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
