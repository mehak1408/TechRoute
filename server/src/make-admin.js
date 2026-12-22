import mongoose from 'mongoose';
import { User } from './models.js';
await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOneAndUpdate({ email: String(process.argv[2]).toLowerCase() }, { role: 'admin' });
console.log(user ? 'Done. Log out and log in again.' : 'No account with that email. Register first.');
await mongoose.disconnect();
