import { get } from 'mongoose';
import WorkEntry from '../models/WorkEntry.js';
export const getOpen = (u) => WorkEntry.findOne({ username: u, status: "open" });
export const create = (data) => WorkEntry.create({ ...data, startTime:new Date(), status: "open"});
export const close = async(u) => {
    const entry = await getOpen(u);
    if(!entry) return null;
    entry.endTime = new Date();
    entry.status = "closed";
    return await entry.save();
};
export const list = (u) => WorkEntry.find({ username: u }).sort({ startTime: -1 });