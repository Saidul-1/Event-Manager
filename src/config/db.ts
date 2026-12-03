import {Pool} from 'pg'
import config from './env';

export const pool = new Pool({connectionString: config.db_connection_string});

const create_users_table_query = `
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(100) NOT NULL CHECK (role IN ('attendee', 'organizer')) DEFAULT 'attendee',

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
    );
`;

const create_events_table_query = `
    CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) CHECK (category IN ('tech', 'music', 'workshop')) NOT NULL,
        date TIMESTAMP NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INTEGER CHECK (total_seats > 0),
        available_seats INTEGER CHECK (available_seats >= 0 AND available_seats <= total_seats),
        price NUMERIC (12, 2) CHECK (price >= 0),
        organizer_id INTEGER NOT NULL REFERENCES users(id),

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
    );
`;

const create_bookings_table_query = `
    CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        event_id INTEGER REFERENCES events(id) NOT NULL,
        attendee_id INTEGER REFERENCES users(id) NOT NULL,

        tickets_booked INTEGER CHECK (tickets_booked > 0) NOT NULL,
        total_price NUMERIC (12, 2) NOT NULL,
        status VARCHAR(100) NOT NULL CHECK (status IN ('confirmed', 'cancelled')) DEFAULT 'confirmed',

        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
    );
`;
const initDB = async () => {
    try {
        // users table query
        await pool.query(create_users_table_query);
        console.log(" user table created");

        // events table query
        await pool.query(create_events_table_query);
        console.log(" event table created");

        // bookings table query
        await pool.query(create_bookings_table_query);
        console.log(" booking table created");
    } catch (error) {
        console.log(error);
    }
};

export default initDB;