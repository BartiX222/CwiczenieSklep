import bcrypt from 'bcryptjs';
import User from '../models/User.js';

export async function seedUsers() {
    if(await User.countDocuments()) return;
    await User.create({
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
        passwordHash: await bcrypt.hash('admin', 10)
    });
}
export const findUser = u => User.findOne({ username: u });
export const verify =(user, pass) => bcrypt.compare(pass, user.passwordHash);