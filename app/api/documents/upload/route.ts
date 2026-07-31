import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';
import { processAndIndexDocument } from '@/lib/services/documentService';

const MAX_SIZE = 20 * 1024 * 1024; // 20MB limit

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll('file') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const uploadedDocs = [];

    for (const file of files) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: `File ${file.name} exceeds 20MB maximum size limit.` }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create document record
      const doc = await prisma.document.create({
        data: {
          userId: userPayload.userId,
          title: file.name.replace(/\.[^/.]+$/, ''),
          filename: file.name,
          fileType: file.type || 'text/plain',
          fileSize: file.size,
          status: 'Uploaded',
        },
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          userId: userPayload.userId,
          action: 'Upload',
          details: `Uploaded document ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`,
          targetId: doc.id,
          targetType: 'Document',
        },
      });

      // Process and index asynchronously / inline
      await processAndIndexDocument(doc.id, buffer, file.name, file.type);

      const updatedDoc = await prisma.document.findUnique({ where: { id: doc.id } });
      uploadedDocs.push(updatedDoc);
    }

    return NextResponse.json({
      message: `Successfully processed ${uploadedDocs.length} documents.`,
      documents: uploadedDocs,
    });
  } catch (error: any) {
    console.error('Document upload error:', error);
    return NextResponse.json({ error: error.message || 'Upload processing failed' }, { status: 500 });
  }
}
