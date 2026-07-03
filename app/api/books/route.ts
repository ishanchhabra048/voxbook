import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import Book from '@/models/Book';
import { rateLimit } from '@/lib/rate-limit';
import { put } from '@vercel/blob';
import fs from 'fs';
import path from 'path';

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const userId = user.userId;
    const books = await Book.find({ userId }).sort({ createdAt: -1 });

    return NextResponse.json({ books });
  } catch (error: any) {
    console.error('Failed to get books:', error);
    return NextResponse.json({ error: 'Failed to fetch books' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = user.userId;

    // Rate Limit check: max 5 uploads per hour per user
    const rateLimitResult = rateLimit(userId, 'pdf-upload', 5, 60 * 60 * 1000);
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Max 5 uploads per hour.' },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate MIME type (must be PDF)
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 });
    }

    // Validate file size (max 25MB)
    const MAX_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 25MB limit' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let fileUrl = '';
    const filename = `${userId}-${Date.now()}-${file.name.replace(/\s+/g, '_')}`;

    // Enforce Vercel Blob upload (local fallback removed for deployment safety)
    const blobToken = process.env.BLOB_STORAGE_TOKEN;
    if (!blobToken) {
      return NextResponse.json({ error: 'BLOB_STORAGE_TOKEN is missing. Server configuration error.' }, { status: 500 });
    }

    try {
      const blobResult = await put(filename, buffer, {
        access: 'public',
        token: blobToken,
      });
      fileUrl = blobResult.url;
    } catch (blobError: any) {
      console.error('Vercel Blob upload failed:', blobError);
      return NextResponse.json({ error: 'Failed to upload PDF to cloud storage.' }, { status: 500 });
    }

    await connectToDatabase();

    // Create the Book record with status 'uploading'
    const newBook = await Book.create({
      userId,
      title: file.name.replace(/\.pdf$/i, ''),
      fileUrl,
      fileSizeBytes: file.size,
      pageCount: 0,
      status: 'uploading',
      extractedText: '',
      chunks: [],
    });

    return NextResponse.json({
      message: 'File uploaded successfully',
      book: newBook,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload PDF file' }, { status: 500 });
  }
}
