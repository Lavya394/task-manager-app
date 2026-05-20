require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

const seedDatabase = async () => {
  try {
    // Connect to database
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected! Cleaning up collections...');

    // 1) Clean existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log('All collections cleared.');

    // 2) Seed Users
    console.log('Seeding Users...');
    // We will save them individually to trigger the pre-save password hashing hook!
    const alice = new User({
      name: 'Alice Cooper',
      email: 'alice@example.com',
      password: 'password123'
    });
    await alice.save();

    const bob = new User({
      name: 'Bob Marley',
      email: 'bob@example.com',
      password: 'password123'
    });
    await bob.save();

    const charlie = new User({
      name: 'Charlie Chaplin',
      email: 'charlie@example.com',
      password: 'password123'
    });
    await charlie.save();

    console.log(`Users seeded: 
    - Admin: alice@example.com (password: password123)
    - Member: bob@example.com (password: password123)
    - Member: charlie@example.com (password: password123)`);

    // 3) Seed Projects
    console.log('Seeding Projects...');
    
    // Project 1
    const project1 = await Project.create({
      title: 'Website Redesign Q3',
      description: 'Upgrade the core marketing website with vibrant landing sections, glassmorphism UI elements, responsive flex layouts, and high SEO scores.',
      admin: alice._id,
      members: [alice._id, bob._id]
    });

    // Project 2
    const project2 = await Project.create({
      title: 'Mobile App Launch',
      description: 'Develop and launch the native mobile companion app to track team workloads and receive real-time push alerts.',
      admin: alice._id,
      members: [alice._id, bob._id, charlie._id]
    });

    // Link projects to users
    alice.projects.push(project1._id, project2._id);
    await alice.save();

    bob.projects.push(project1._id, project2._id);
    await bob.save();

    charlie.projects.push(project2._id);
    await charlie.save();

    console.log('Projects created successfully.');

    // 4) Seed Tasks
    console.log('Seeding Tasks...');

    const now = new Date();
    
    // Project 1 Tasks
    const task1 = await Task.create({
      title: 'Draft landing page mockups',
      description: 'Create high-fidelity landing grids and pick harmonized color palettes in Figma.',
      priority: 'high',
      status: 'done',
      dueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      assignedTo: bob._id,
      createdBy: alice._id,
      project: project1._id
    });

    const task2 = await Task.create({
      title: 'Set up Express JWT API routing',
      description: 'Implement secure login, signup routes, and the protect authentication middleware.',
      priority: 'medium',
      status: 'in-progress',
      dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days in future
      assignedTo: alice._id,
      createdBy: alice._id,
      project: project1._id
    });

    const task3 = await Task.create({
      title: 'Draft database design and indexes',
      description: 'Create Mongoose relationship Schemas and add compound indexes for fast lookups. CRITICAL TARGET - CURRENTLY PENDING.',
      priority: 'high',
      status: 'to-do',
      dueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (OVERDUE!)
      assignedTo: bob._id,
      createdBy: alice._id,
      project: project1._id
    });

    // Project 2 Tasks
    const task4 = await Task.create({
      title: 'Bootstrap React Native shell',
      description: 'Initialize application workspace, set up navigation stacks, and connect global tailwind stylesheets.',
      priority: 'medium',
      status: 'to-do',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
      assignedTo: charlie._id,
      createdBy: alice._id,
      project: project2._id
    });

    const task5 = await Task.create({
      title: 'Configure APNS push alerts',
      description: 'Set up Apple Developer key credentials and wire background notification triggers.',
      priority: 'high',
      status: 'to-do',
      dueDate: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000), // 4 days in future
      assignedTo: bob._id,
      createdBy: alice._id,
      project: project2._id
    });

    console.log('Tasks seeded successfully.');
    console.log('🎉 Database seeding completed successfully! Close connection.');
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('💥 Database seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
