import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { isEmailConfigured, isPushConfigured } from '../services/reminderScheduler.js';

export async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({
      userId: req.user._id,
      channel: 'inApp',
      status: 'sent',
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.status(200).json({
      success: true,
      data: {
        notifications: notifications.map(({ failureReason: _failureReason, ...notification }) => notification),
        emailConfigured: isEmailConfigured(),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Notification ID is invalid.' });
  }
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, channel: 'inApp', status: 'sent' },
      { $set: { readAt: new Date() } },
      { new: true },
    ).lean();
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found.' });
    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      data: { notification },
    });
  } catch (error) {
    return next(error);
  }
}

export function getVapidPublicKey(_req, res) {
  return res.status(200).json({
    success: true,
    data: {
      configured: isPushConfigured(),
      publicKey: process.env.VAPID_PUBLIC_KEY?.trim() || null,
    },
  });
}

export async function savePushSubscription(req, res, next) {
  const { subscription } = req.body ?? {};
  if (!subscription || typeof subscription.endpoint !== 'string') {
    return res.status(400).json({ success: false, message: 'Valid push subscription is required.' });
  }
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { pushSubscription: subscription } });
    return res.status(200).json({
      success: true,
      message: 'Mobile push notifications enabled.',
    });
  } catch (error) {
    return next(error);
  }
}
