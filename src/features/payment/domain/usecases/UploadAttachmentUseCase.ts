import type { PaymentRepository } from '../repositories/PaymentRepository';
import { ValidationError } from '@/core/errors';
import { Logger } from '@/core/logger';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

export class UploadAttachmentUseCase {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(
    userId: string,
    uri: string,
    fileName: string,
    fileSize?: number,
    mimeType?: string
  ): Promise<string> {
    // Validate file size
    if (fileSize && fileSize > MAX_FILE_SIZE) {
      throw new ValidationError('File size must be less than 10MB');
    }

    // Validate file type
    if (mimeType && !ALLOWED_TYPES.includes(mimeType)) {
      throw new ValidationError('Only images and PDFs are allowed');
    }

    Logger.info('STORAGE', 'Uploading attachment', { fileName });

    const path = await this.repository.uploadAttachment(userId, uri, fileName);

    Logger.info('STORAGE', 'Attachment uploaded successfully', { path });

    return path;
  }
}

