import { pool } from "../../config/db";

const bookEventInDB = async (attendeeId: number, eventId: number, ticketCount: number) => {
    const eventDetail = (await pool.query(`SELECT * FROM events WHERE id=$1`,[eventId])).rows[0];
    // console.log(eventDetail);
    if(!eventDetail) {
        throw Object.assign(new Error("Event Not Found"), {'statusCode': 404});
    }
    if(eventDetail.organizer_id === attendeeId) {
        throw Object.assign(new Error("Organizers cannot book their own events"), {'statusCode': 403});
    }
    if(eventDetail.available_seats < ticketCount) {
        throw Object.assign(new Error("Insufficient Seats"), {'statusCode': 400});
    }
    if(eventDetail.date < Date.now()) {
        throw Object.assign(new Error("Event already passed"), {'statusCode': 400});
    }
    const updatedAvailableSeats = eventDetail.available_seats-ticketCount;
    console.log(updatedAvailableSeats);
    const totalPrice = ticketCount*eventDetail.price;
    // update the events table
    await pool.query(`
        UPDATE events
        SET
            available_seats=$1,
            updated_at=NOW()
        WHERE id=$2
        RETURNING *
    `, [updatedAvailableSeats, eventId]);

    const result = await pool.query(`
        INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
    `, [eventId, attendeeId, ticketCount, totalPrice, 'confirmed']);
    return result;
}
const getUserBookingsFromDB = async (userId: number) => {
    const result = await pool.query(`
        SELECT 
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b INNER JOIN events e ON b.event_id = e.id
        WHERE attendee_id=$1
        ORDER BY b.created_at DESC
    `,[userId]);

    return result;
}
const cancelBookingInDB= async (userId: number, bookingId: number) => {
    const bookingDetails = (await pool.query(`
        SELECT * FROM bookings WHERE id=$1
    `,[bookingId])).rows[0];

    if(!bookingDetails) {
        throw Object.assign(new Error("Booking Not Found"), {'statusCode': 404});
    }
    if(userId !== bookingDetails.attendee_id) {
        throw Object.assign(new Error("This booking belongs to another user"), {'statusCode': 403});
    }
    if(bookingDetails.status === 'cancelled') {
        throw Object.assign(new Error("Booking already cancelled"), {'statusCode': 409});
    }
    const eventDate = (await pool.query(`
       SELECT e.date
       FROM bookings b INNER JOIN events e ON b.event_id=e.id
       WHERE b.id=$1
    `,[bookingId])).rows[0];
    if(new Date(eventDate.date).getTime() < Date.now()) {
        throw Object.assign(new Error("Event already passed"), {'statusCode': 400});
    }

    await pool.query(`
        UPDATE events
        SET 
            available_seats = available_seats+$1,
            updated_at = NOW()
        WHERE id=$2
        RETURNING *
    `, [bookingDetails.tickets_booked, bookingDetails.event_id]);

    const result = await pool.query(`
        UPDATE bookings
        SET 
            status = 'cancelled',
            updated_at = NOW()
        WHERE id=$1
        RETURNING *
    `,[bookingId]);

    return result;
}
export const bookingService = {
    bookEventInDB, getUserBookingsFromDB, cancelBookingInDB
}