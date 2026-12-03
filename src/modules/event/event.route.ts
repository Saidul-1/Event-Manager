import Router from 'express'
import auth from '../../middleware/auth'
import { eventController } from './event.controller';

export const eventRouter = Router();

eventRouter.post('/', auth('organizer'), eventController.createEvent);
eventRouter.get('/', eventController.getAllEvents);
eventRouter.get('/:id', eventController.getEventById);
eventRouter.patch('/:id', auth('organizer'), eventController.updateEvent);
eventRouter.delete('/:id', auth('organizer'), eventController.deleteEvent);
