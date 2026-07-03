import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IConversation extends Document {
  userId: mongoose.Types.ObjectId;
  bookId: mongoose.Types.ObjectId;
  vapiCallId: string;
  startedAt: Date;
  endedAt?: Date;
  durationSeconds?: number;
  status: 'active' | 'completed' | 'error';
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bookId: { type: Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    vapiCallId: { type: String, required: true },
    startedAt: { type: Date, required: true, default: Date.now },
    endedAt: { type: Date },
    durationSeconds: { type: Number },
    status: {
      type: String,
      enum: ['active', 'completed', 'error'],
      required: true,
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const Conversation: Model<IConversation> =
  mongoose.models.Conversation || mongoose.model<IConversation>('Conversation', ConversationSchema);

export default Conversation;
