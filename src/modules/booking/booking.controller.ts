import type { Request , Response } from 'express';
import { bookingService } from './booking.service';

const bookEvent = async (req: Request, res: Response) => {
    try {
        const attendeeId = req.currentUser?.id;
        const eventId = Number(req.body?.event_id);
        const ticketCount = Number(req.body?.tickets_booked);
        // console.log(eventId, attendeeId, ticketCount);

        if(!eventId || !ticketCount || ticketCount <= 0) {
            throw Object.assign(new Error("Invalid request"), {'statusCode': 400});
        }
        const result = await bookingService.bookEventInDB(attendeeId, eventId, ticketCount);

        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0]
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        });
    }
}

const getUserBookings = async (req: Request, res: Response) => {
    try {
        const userId = req.currentUser?.id;
        const result = await bookingService.getUserBookingsFromDB(userId);

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        });
    }
}

const cancelBooking = async (req: Request, res: Response) => {
    try {
        const userId = req.currentUser?.id;
        const bookingId = Number(req.params.id);
        if(!bookingId || bookingId < 0) {
            throw Object.assign(new Error("Invalid request"), {'statusCode': 400});
        }
        const result = await bookingService.cancelBookingInDB(userId, bookingId);

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result.rows[0]
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        });
    }
}
export const bookingController = {
    bookEvent, getUserBookings, cancelBooking
}