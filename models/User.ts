import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  provider: 'credentials' | 'google';
  role: 'user' | 'admin';
  preferredVoiceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String },
    provider: { type: String, enum: ['credentials', 'google'], required: true, default: 'credentials' },
    role: { type: String, enum: ['user', 'admin'], required: true, default: 'user' },
    preferredVoiceId: { type: String },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
