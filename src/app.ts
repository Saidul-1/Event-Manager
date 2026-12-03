import express, { type Application } from 'express'
import { authRouter } from './modules/auth/auth.route';
import { eventRouter } from './modules/event/event.route';
import { bookingRouter } from './modules/booking/booking.route'
import { globalErrorHandler } from './middleware/globalErrorHandler';


const app: Application = express();

app.use(express.json());
app.get('/', (req, res) => {
    res.send("Hello World");
});

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/events', eventRouter);
app.use('/api/v1/bookings', bookingRouter);

app.use(globalErrorHandler);
export default app;