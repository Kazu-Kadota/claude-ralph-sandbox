import db from './db';

console.log('Running seed data...');

// Clear existing data in reverse dependency order
db.exec(`
  DELETE FROM task_labels;
  DELETE FROM tasks;
  DELETE FROM labels;
  DELETE FROM users;
`);

// Seed users
const insertUser = db.prepare(
  'INSERT INTO users (name, email) VALUES (?, ?)'
);

const user1 = insertUser.run('Alice Johnson', 'alice@example.com');
const user2 = insertUser.run('Bob Smith', 'bob@example.com');
const user3 = insertUser.run('Carol White', 'carol@example.com');

const userIds = {
  alice: user1.lastInsertRowid as number,
  bob: user2.lastInsertRowid as number,
  carol: user3.lastInsertRowid as number,
};

console.log(`Created ${3} users.`);

// Seed labels
const insertLabel = db.prepare(
  'INSERT INTO labels (name, color) VALUES (?, ?)'
);

const label1 = insertLabel.run('Bug', '#ef4444');
const label2 = insertLabel.run('Feature', '#3b82f6');
const label3 = insertLabel.run('Enhancement', '#8b5cf6');
const label4 = insertLabel.run('Documentation', '#f59e0b');
const label5 = insertLabel.run('Urgent', '#dc2626');

const labelIds = {
  bug: label1.lastInsertRowid as number,
  feature: label2.lastInsertRowid as number,
  enhancement: label3.lastInsertRowid as number,
  documentation: label4.lastInsertRowid as number,
  urgent: label5.lastInsertRowid as number,
};

console.log(`Created ${5} labels.`);

// Seed tasks
const insertTask = db.prepare(`
  INSERT INTO tasks (title, description, status, priority, assignee_id)
  VALUES (?, ?, ?, ?, ?)
`);

const task1 = insertTask.run(
  'Set up project repository',
  'Initialize the Git repository, configure CI/CD pipeline, and set up branch protection rules.',
  'done',
  'high',
  userIds.alice
);

const task2 = insertTask.run(
  'Design database schema',
  'Create the entity-relationship diagram and define all table structures for the task manager.',
  'done',
  'high',
  userIds.bob
);

const task3 = insertTask.run(
  'Implement user authentication',
  'Build login, registration, and JWT token management endpoints.',
  'in_progress',
  'urgent',
  userIds.alice
);

const task4 = insertTask.run(
  'Build task CRUD API',
  'Create REST endpoints for creating, reading, updating, and deleting tasks.',
  'in_progress',
  'high',
  userIds.bob
);

const task5 = insertTask.run(
  'Create frontend UI components',
  'Develop reusable React components for the task board, cards, and filters.',
  'in_review',
  'medium',
  userIds.carol
);

const task6 = insertTask.run(
  'Write API documentation',
  'Document all API endpoints using OpenAPI/Swagger specification.',
  'todo',
  'low',
  userIds.carol
);

const task7 = insertTask.run(
  'Fix login page overflow bug',
  'The login form overflows on mobile screens with viewports smaller than 375px.',
  'todo',
  'medium',
  userIds.alice
);

const task8 = insertTask.run(
  'Add task filtering and search',
  'Implement client-side and server-side filtering by status, priority, assignee, and labels.',
  'todo',
  'medium',
  null
);

const taskIds = {
  setupRepo: task1.lastInsertRowid as number,
  dbSchema: task2.lastInsertRowid as number,
  userAuth: task3.lastInsertRowid as number,
  taskApi: task4.lastInsertRowid as number,
  frontendUi: task5.lastInsertRowid as number,
  apiDocs: task6.lastInsertRowid as number,
  loginBug: task7.lastInsertRowid as number,
  filtering: task8.lastInsertRowid as number,
};

console.log(`Created ${8} tasks.`);

// Seed task_labels
const insertTaskLabel = db.prepare(
  'INSERT INTO task_labels (task_id, label_id) VALUES (?, ?)'
);

insertTaskLabel.run(taskIds.userAuth, labelIds.feature);
insertTaskLabel.run(taskIds.userAuth, labelIds.urgent);
insertTaskLabel.run(taskIds.taskApi, labelIds.feature);
insertTaskLabel.run(taskIds.frontendUi, labelIds.feature);
insertTaskLabel.run(taskIds.frontendUi, labelIds.enhancement);
insertTaskLabel.run(taskIds.apiDocs, labelIds.documentation);
insertTaskLabel.run(taskIds.loginBug, labelIds.bug);
insertTaskLabel.run(taskIds.loginBug, labelIds.urgent);
insertTaskLabel.run(taskIds.filtering, labelIds.feature);
insertTaskLabel.run(taskIds.filtering, labelIds.enhancement);

console.log('Seed data complete.');
db.close();
