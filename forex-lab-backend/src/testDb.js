const pool = require("./config/db");

async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log("MySQL connected successfully!");

        const [rows] = await connection.query(
            "SELECT DATABASE() AS database_name, @@port AS port"
        );

        console.log("Database:", rows[0].database_name);
        console.log("Port:", rows[0].port);

        connection.release();
        await pool.end();
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exitCode = 1;
    }
}

testConnection();