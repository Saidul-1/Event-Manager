import Router from 'express'
import auth from '../../middleware/auth';
import { bookingController } from './booking.controller';

export const bookingRouter = Router();

bookingRouter.post('/', auth('organizer', 'attendee'), bookingController.bookEvent);
bookingRouter.get('/', auth('organizer', 'attendee'), bookingController.getUserBookings);
bookingRouter.patch('/:id/cancel', auth('organizer', 'attendee'), bookingController.cancelBooking);