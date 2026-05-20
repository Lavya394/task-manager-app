const User = require('../models/User');
const AppError = require('../utils/appError');
const { signToken } = require('../utils/jwt');

// 1) Register a new User
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('Email is already in use. Please log in.', 400));
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      password
    });

    // Generate token
    const token = signToken(newUser._id);

    // Hide password in response
    newUser.password = undefined;

    res.status(201).json({
      status: 'success',
      token,
      data: {
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          createdAt: newUser.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2) Login User
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Check if user exists and password is correct (select password since it is hidden by default)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !(await user.comparePassword(password, user.password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // Generate token
    const token = signToken(user._id);

    // Hide password in response
    user.password = undefined;

    res.status(200).json({
      status: 'success',
      token,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// 3) Get Current Logged In User
exports.getMe = async (req, res, next) => {
  try {
    // req.user was attached by the protect middleware
    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          createdAt: req.user.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
