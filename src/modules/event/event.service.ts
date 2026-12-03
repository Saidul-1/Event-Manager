import { pool } from '../../config/db';
import type { IEvent } from './event.interface';

const createEventInDB = async (eventPayload: IEvent) => {
    const {title, description, category, date, location, total_seats, price, user_id} = eventPayload;

    if(!title || !description || !category || !date || !location || !total_seats || total_seats <= 0 || price === undefined || price < 0) {
        throw Object.assign(new Error("Invalid input"), {'statusCode': 400});
    }
    const createEventQuery = `
        INSERT INTO events
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *
    `;
    const result = await pool.query(createEventQuery, [title, description, category, date, location, total_seats, price, user_id]);
    // console.log(result);

    return result;
}

const getAllEventsFromDB = async () => {
    const result = await pool.query(`SELECT * FROM events`);
    return result;
}

const getEventByIdFromDB = async (event_id: number) => {
    const eventDetail = await pool.query(`SELECT * FROM events WHERE id=$1`,[event_id]);
    if(eventDetail.rowCount === 0) {
        throw Object.assign(new Error("Event Not Found"), {'statusCode': 404});
    }
    const organizerDetail =  await pool.query(`
            SELECT id, name, email FROM users WHERE id=$1
        `,[eventDetail.rows[0].organizer_id]);
    const result = eventDetail.rows[0];
    result["organizer"] = organizerDetail.rows[0];
    
    return result;
}

const updateEventInDB = async(event_id: number, eventPayload: Partial<IEvent>) => {
    const {title, description, category, date, location, total_seats, price, user_id} = eventPayload;
    if(!title && !description && !category && !date && !location && !total_seats && price === undefined) {
        throw Object.assign(new Error("At least one valid property required"), {'statusCode': 400});
    }
    if((total_seats && total_seats <= 0) || (price && price < 0)) {
        throw Object.assign(new Error("Invalid input"), {'statusCode': 400});
    }

    const target_event = (await pool.query(`SELECT * FROM events WHERE id=$1`,[event_id])).rows[0];
    // console.log(target_event);
    if(!target_event) {
        throw Object.assign(new Error("Event not found"), {'statusCode': 404});
    }
    if(user_id !== target_event.organizer_id) {
        throw Object.assign(new Error("Not the owner"), {'statusCode': 403});
    }
    const sold_seats = target_event.total_seats-target_event.available_seats;
    if(total_seats && total_seats < sold_seats) {
        throw Object.assign(new Error("Total seats below sold seats"), {'statusCode': 400});
    }
    const updateEventQuery = `
    Update events
    SET 
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
    WHERE id=$9
    RETURNING *
    `;

    const values = [title??null, description??null, category??null, date??null, location??null, total_seats??null, total_seats?total_seats-sold_seats:null, price??null, event_id];
    const result = await pool.query(updateEventQuery, values);

    // console.log(result);
    return result;
}

const deleteEventInDB = async(event_id: number, user_id: number) => {
    const target_event = (await pool.query(`SELECT * FROM events WHERE id=$1`,[event_id])).rows[0];
    // console.log(target_event);
    if(!target_event) {
        throw Object.assign(new Error("Event not found"), {'statusCode': 404});
    }
    if(user_id !== target_event.organizer_id) {
        throw Object.assign(new Error("Not the owner"), {'statusCode': 403});
    }
    if(target_event.total_seats !== target_event.available_seats) {
        throw Object.assign(new Error("Event has confirmed bookings"), {'statusCode': 400});
    }
    const bookingDetails = await pool.query(`
        SELECT * FROM bookings
        WHERE event_id=$1 AND status='confirmed'
    `, [event_id]);
    if(bookingDetails.rowCount !== 0) {
        throw Object.assign(new Error("Event has confirmed bookings"), {'statusCode': 400});
    }
    
    const result = await pool.query(`
        DELETE FROM events 
        WHERE id=$1
        RETURNING *
    `, [event_id]);

    console.log(result);
    // return result;
}
export const eventService = {
    createEventInDB, getAllEventsFromDB, getEventByIdFromDB, updateEventInDB, deleteEventInDB
}