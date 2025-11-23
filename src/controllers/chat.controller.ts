import { Request, Response, NextFunction } from 'express';
import Chat from '../models/Chat';

export const getChatWithUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    const other = req.params.userId;
    const chat = await Chat.findOne({ $or: [{ senderId: user.id, receiverId: other }, { senderId: other, receiverId: user.id }] });
    if (!chat) return res.json({ messages: [] });
    res.json({ messages: chat.messages });
  } catch (err) { next(err); }
};
