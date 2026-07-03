import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBookChunk {
  index: number;
  text: string;
  pageStart: number;
  pageEnd: number;
}

export interface IBook extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  author?: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;
  status: 'uploading' | 'processing' | 'ready' | 'failed';
  extractedText: string;
  chunks: IBookChunk[];
  vapiAssistantId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookChunkSchema = new Schema<IBookChunk>({
  index: { type: Number, required: true },
  text: { type: String, required: true },
  pageStart: { type: Number, required: true },
  pageEnd: { type: Number, required: true },
});

const BookSchema = new Schema<IBook>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    author: { type: String },
    fileUrl: { type: String, required: true },
    fileSizeBytes: { type: Number, required: true },
    pageCount: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['uploading', 'processing', 'ready', 'failed'],
      required: true,
      default: 'uploading',
    },
    extractedText: { type: String, default: '' },
    chunks: { type: [BookChunkSchema], default: [] },
    vapiAssistantId: { type: String },
  },
  {
    timestamps: true,
  }
);

const Book: Model<IBook> = mongoose.models.Book || mongoose.model<IBook>('Book', BookSchema);

export default Book;
