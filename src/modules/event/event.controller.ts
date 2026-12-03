import type {Request, Response} from 'express'
import { eventService } from './event.service';

const createEvent = async (req: Request, res: Response) => {
    try {
        if(!req.body) {
            throw Object.assign(new Error("Empty body"), {'statusCode': 400});
        }        
        req.body.user_id = req.currentUser?.id;
        const result = await eventService.createEventInDB(req.body);

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        })
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error,
        })
    }
}
const getAllEvents = async (req: Request, res: Response) => {
    try {
        const result = await eventService.getAllEventsFromDB();

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result.rows
        })
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        })
    }
}
const getEventById = async (req: Request, res: Response) => {
    try {
        const eventId = Number(req.params.id);
        if(!eventId || eventId <= 0) {
            throw Object.assign(new Error("Invalid Event ID"), {'statusCode': 400});
        }
        const result = await eventService.getEventByIdFromDB(eventId);

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result
        })
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        })
    }
}
const updateEvent = async (req: Request, res: Response) => {
    try {
        const eventId = Number(req.params.id);
        if(!eventId || eventId <= 0) {
            throw Object.assign(new Error("Invalid Event ID"), {'statusCode': 400});
        }
        if(!req.body) {
            throw Object.assign(new Error("Empty body"), {'statusCode': 400});
        }
        req.body.user_id = req.currentUser?.id;
        const result = await eventService.updateEventInDB(eventId, req.body);

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result.rows[0]
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        })
    }
}
const deleteEvent = async (req: Request, res: Response) => {
    try {
        const eventId = Number(req.params.id);
        const userId = req.currentUser?.id;
        if(!eventId || eventId <= 0) {
            throw Object.assign(new Error("Invalid Event ID"), {'statusCode': 400});
        }
        await eventService.deleteEventInDB(eventId, userId);

        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null
        });
    } catch (error: any) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            error: error
        })
    }
}
export const eventController = {
    createEvent, getAllEvents, getEventById, updateEvent, deleteEvent
}