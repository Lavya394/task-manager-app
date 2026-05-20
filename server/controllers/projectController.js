const Project = require('../models/Project');
const User = require('../models/User');
const AppError = require('../utils/appError');

// 1) Create a new project
exports.createProject = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const adminId = req.user._id;

    // Create the project
    const newProject = await Project.create({
      title,
      description,
      admin: adminId,
      members: [adminId] // The admin is automatically the first member
    });

    // Add this project to the admin's projects list
    await User.findByIdAndUpdate(adminId, {
      $push: { projects: newProject._id }
    });

    res.status(201).json({
      status: 'success',
      data: {
        project: newProject
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2) Get all projects the current user is part of (as Admin or Member)
exports.getAllProjects = async (req, res, next) => {
  try {
    // Find projects where user is in members array
    const projects = await Project.find({
      members: req.user._id
    })
      .populate('admin', 'name email')
      .populate('members', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: projects.length,
      data: {
        projects
      }
    });
  } catch (error) {
    next(error);
  }
};

// 3) Get single project details (requires membership check)
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    if (!project) {
      return next(new AppError('No project found with that ID', 404));
    }

    // Auth check: User must be a member or admin
    const isMember = project.members.some(member => member._id.toString() === req.user._id.toString());
    if (!isMember) {
      return next(new AppError('You do not have permission to access this project', 403));
    }

    res.status(200).json({
      status: 'success',
      data: {
        project
      }
    });
  } catch (error) {
    next(error);
  }
};

// 4) Add a member to a project (Admin only)
exports.addMember = async (req, res, next) => {
  try {
    const { email } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return next(new AppError('No project found with that ID', 404));
    }

    // Role-check: Only project admin can add members
    if (project.admin.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the Project Admin can manage project members', 403));
    }

    // Find the user by email
    const memberToAdd = await User.findOne({ email });
    if (!memberToAdd) {
      return next(new AppError(`No user found with the email: ${email}`, 404));
    }

    // Check if user is already in the project
    const isAlreadyMember = project.members.includes(memberToAdd._id);
    if (isAlreadyMember) {
      return next(new AppError('User is already a member of this project', 400));
    }

    // Bidirectional update: push member to project and project to member
    project.members.push(memberToAdd._id);
    await project.save();

    memberToAdd.projects.push(project._id);
    await memberToAdd.save();

    // Populate and send back updated members list
    const updatedProject = await Project.findById(project._id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    res.status(200).json({
      status: 'success',
      message: 'Member added successfully',
      data: {
        project: updatedProject
      }
    });
  } catch (error) {
    next(error);
  }
};

// 5) Remove a member from a project (Admin only)
exports.removeMember = async (req, res, next) => {
  try {
    const { memberId } = req.params;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return next(new AppError('No project found with that ID', 404));
    }

    // Role-check: Only project admin can remove members
    if (project.admin.toString() !== req.user._id.toString()) {
      return next(new AppError('Only the Project Admin can manage project members', 403));
    }

    // Edge case: Admin cannot remove themselves
    if (project.admin.toString() === memberId) {
      return next(new AppError('The Project Admin cannot be removed from the project', 400));
    }

    // Check if user is a member
    if (!project.members.includes(memberId)) {
      return next(new AppError('User is not a member of this project', 400));
    }

    // Bidirectional update: pull member from project and project from member
    project.members.pull(memberId);
    await project.save();

    await User.findByIdAndUpdate(memberId, {
      $pull: { projects: project._id }
    });

    const updatedProject = await Project.findById(project._id)
      .populate('admin', 'name email')
      .populate('members', 'name email');

    res.status(200).json({
      status: 'success',
      message: 'Member removed successfully',
      data: {
        project: updatedProject
      }
    });
  } catch (error) {
    next(error);
  }
};
