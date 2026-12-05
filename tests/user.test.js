const request = require("supertest");
const app = require("../server");
const pool = require("../config/db");

const testEmail = "sara.integration@test.com";

describe("POST /users Integration Test", () => {

    // Create table before testing
    beforeAll(async () => {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    });

    // Remove old test data before test
    beforeEach(async () => {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testEmail]
        );
    });

    // Clean up test data after test
    afterEach(async () => {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [testEmail]
        );
    });

    // Close database connection
    afterAll(async () => {
        await pool.end();
    });

    test("Should register a user and save it in PostgreSQL", async () => {

        // Send POST request
        const response = await request(app)
            .post("/users")
            .send({
                name: "Sara",
                email: testEmail,
                password: "Sara12345"
            });

        // Verify API response
        expect(response.status).toBe(201);

        expect(response.body.message).toBe(
            "User registered successfully"
        );

        expect(response.body.user.email).toBe(testEmail);

        // Verify actual database record
        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [testEmail]
        );

        expect(result.rows.length).toBe(1);

        expect(result.rows[0].name).toBe("Sara");

        expect(result.rows[0].email).toBe(testEmail);

        // Password should be hashed, not stored as plain text
        expect(result.rows[0].password_hash).not.toBe("Sara12345");

    });

});