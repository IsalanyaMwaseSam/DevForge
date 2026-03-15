const { poolPromise, sql } = require('./config/db');

async function migrate() {
    try {
        const pool = await poolPromise;
        await pool.request().query('ALTER TABLE ProjectSettings ADD LocalRepoPath NVARCHAR(500)');
        console.log('Successfully added LocalRepoPath to ProjectSettings');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
