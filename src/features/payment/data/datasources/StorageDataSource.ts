import { supabase } from '@/core/config';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import { API_ROUTES } from '@/core/constants';
import RNFS from 'react-native-fs';
import { decode as atob } from 'base-64';

const BUCKET = API_ROUTES.STORAGE.ATTACHMENTS_BUCKET;

export class StorageDataSource {
  async uploadAttachment(
    userId: string,
    uri: string,
    fileName: string
  ): Promise<string> {
    Logger.debug('STORAGE', 'Reading file', { uri });

    // Read file as base64
    const fileContent = await RNFS.readFile(uri, 'base64');
    const fileBuffer = this.base64ToArrayBuffer(fileContent);

    // Generate unique path
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `${userId}/${timestamp}_${sanitizedFileName}`;

    Logger.debug('STORAGE', 'Uploading to Supabase Storage', { path });

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .upload(path, fileBuffer, {
        contentType: this.getMimeType(fileName),
        upsert: false,
      });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return data.path;
  }

  getPublicUrl(path: string): string {
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  private getMimeType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      pdf: 'application/pdf',
    };
    return mimeTypes[ext ?? ''] ?? 'application/octet-stream';
  }
}
