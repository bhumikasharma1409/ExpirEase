import { Router } from 'express';
import {
  getNotifications,
  getVapidPublicKey,
  markNotificationRead,
  savePushSubscription,
} from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const notificationRouter = Router();

notificationRouter.use(authenticate);
notificationRouter.get('/vapid-public-key', getVapidPublicKey);
notificationRouter.post('/subscribe', savePushSubscription);
notificationRouter.get('/', getNotifications);
notificationRouter.patch('/:id/read', markNotificationRead);

export default notificationRouter;
