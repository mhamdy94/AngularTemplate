import { Observable } from 'rxjs';

export type FileUploadStatus = 'pending' | 'uploading' | 'success' | 'warning' | 'error';

export type FileUploadErrorType = 'validation' | 'upload';

export type FileUploadItem = {
  id?: string;
  file: File;
  status?: FileUploadStatus | undefined;
  message?: string | null | undefined;
  uploadId?: string | null | undefined;
  errorType?: FileUploadErrorType | undefined;
  attempts?: number | undefined;
};

export type FileUploadHandler = (item: FileUploadItem) => Observable<string>;
