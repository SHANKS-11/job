import cron from 'node-cron';
import User from '../models/User';

export const startOtpCleanupCron = () => {
  // every 6 hours at minute 0
  cron.schedule('0 */6 * * *', async () => {
    try {
      const now = new Date();
      const res = await User.updateMany({}, { $pull: { OTP: { expiresIn: { $lte: now } } } });
      console.log('OTP cleanup done');
    } catch (err) {
      console.error('OTP cleanup error', err);
    }
  });
};
