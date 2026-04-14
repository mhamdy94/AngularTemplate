export type UploadError =
  | string
  | Error
  | { message?: string }
  | { error?: { message?: string } }
  | null
  | undefined;
