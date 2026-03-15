const { poolPromise, sql } = require('./config/db');

async function createTable() {
  try {
    const pool = await poolPromise;
    await pool.query(`
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ProjectSettings' and xtype='U')
      CREATE TABLE ProjectSettings (
        ProjectId INT PRIMARY KEY FOREIGN KEY REFERENCES Projects(ProjectId) ON DELETE CASCADE,
        AiEngine NVARCHAR(50) DEFAULT 'local',
        LifecycleModel NVARCHAR(50) DEFAULT 'agile',
        GithubToken NVARCHAR(255),
        GitlabToken NVARCHAR(255),
        AutoAssign BIT DEFAULT 1,
        Notifications BIT DEFAULT 1
      )
    `);
    console.log("ProjectSettings table created successfully");
    process.exit(0);
  } catch (err) {
    console.error("Error creating table", err);
    process.exit(1);
  }
}

createTable();
