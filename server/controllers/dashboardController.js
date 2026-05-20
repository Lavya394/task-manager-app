const Task = require('../models/Task');
const Project = require('../models/Project');
const mongoose = require('mongoose');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1) Find all projects the current user is a member/admin of
    const userProjects = await Project.find({ members: userId });
    
    if (!userProjects || userProjects.length === 0) {
      return res.status(200).json({
        status: 'success',
        data: {
          totalTasks: 0,
          statusCounts: {
            'to-do': 0,
            'in-progress': 0,
            'done': 0
          },
          overdueCount: 0,
          overdueTasks: [],
          workload: []
        }
      });
    }

    const projectIds = userProjects.map(project => project._id);

    // 2) Run parallel database queries for efficiency
    
    // Query A: Total tasks count
    const totalTasks = await Task.countDocuments({ project: { $in: projectIds } });

    // Query B: Status counts via aggregation
    const statusCountsAgg = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Format status count cleanly
    const statusCounts = {
      'to-do': 0,
      'in-progress': 0,
      'done': 0
    };
    statusCountsAgg.forEach(item => {
      if (item._id in statusCounts) {
        statusCounts[item._id] = item.count;
      }
    });

    // Query C: Fetch overdue tasks (dueDate in past, status NOT done)
    const now = new Date();
    const overdueTasks = await Task.find({
      project: { $in: projectIds },
      status: { $ne: 'done' },
      dueDate: { $lt: now }
    })
      .populate('assignedTo', 'name email')
      .populate('project', 'title')
      .sort('dueDate')
      .limit(10); // Limit to top 10 urgent overdue tasks

    const overdueCount = await Task.countDocuments({
      project: { $in: projectIds },
      status: { $ne: 'done' },
      dueDate: { $lt: now }
    });

    // Query D: User workload aggregation (count tasks per assigned user)
    const workloadAgg = await Task.aggregate([
      { 
        $match: { 
          project: { $in: projectIds },
          assignedTo: { $exists: true, $ne: null }
        } 
      },
      { 
        $group: { 
          _id: '$assignedTo', 
          count: { $sum: 1 } 
        } 
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          _id: 1,
          count: 1,
          name: '$userInfo.name',
          email: '$userInfo.email'
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        totalTasks,
        statusCounts,
        overdueCount,
        overdueTasks,
        workload: workloadAgg
      }
    });
  } catch (error) {
    next(error);
  }
};
