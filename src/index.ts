import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import connectDB from './config/db';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/users.routes';
import companyRoutes from './routes/companies.routes';
import jobRoutes from './routes/jobs.routes';
import applicationRoutes from './routes/applications.routes';
import chatRoutes from './routes/chat.routes';
import { graphqlHTTP } from 'express-graphql';
import schema from './graphql/schema';
import errorHandler from './middlewares/error.handler';
import { startOtpCleanupCron } from './utils/cron';

const app = express();
const server = http.createServer(app);
const io = new IOServer(server, { cors: { origin: '*' } });

// make io available in app locals
app.set('io', io);

const PORT = process.env.PORT || 4000;

connectDB();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static('uploads'));

const limiter = rateLimit({ windowMs: 15*60*1000, max: 200 });
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/chat', chatRoutes);

app.use('/graphql', graphqlHTTP({ schema, graphiql: true }));

app.use(errorHandler);

// Socket.io basic handlers
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('join', (room) => { socket.join(room); });
  socket.on('send_message', (payload) => {
    const { to } = payload;
    socket.to(to).emit('receive_message', payload);
  });
});

startOtpCleanupCron();

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
