import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  forwardRef,
  HostListener,
  Input,
  OnDestroy,
  Output,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize, Subscription } from 'rxjs';
import {
  FileUploadErrorType,
  FileUploadHandler,
  FileUploadItem,
  FileUploadStatus,
} from '../../models/file-upload.model';
import { UploadError } from './upload.model';

@Component({
  selector: 'file-upload',
  standalone: true,
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor, OnDestroy {
  @Input() label: string = 'Upload Files';
  @Input() description: string = 'Drag and drop files here to upload or click Browse Files.';
  @Input() helperText: string =
    'Maximum file size allowed is 4MB; supported formats include .jpg, .jpeg, .png, .pdf.';

  // ✅ NEW: allow parent wrapper (form-field) to be the single label/hint/errors source
  @Input() hideLabel = false;
  @Input() hideDescription = false;
  @Input() hideHelperText = false;

  @Input() multiple: boolean = true;
  @Input() accept: string | undefined = '.pdf,.jpg,.jpeg,.png';
  @Input() maxFileSize = 4 * 1024 * 1024;
  @Input() maxFiles: number | undefined;

  @Input() illustrationSrc = 'assets/imgs/file-upload.svg';
  @Input() illustrationAlt = 'Upload files illustration';

  @Input() containerClass = '';

  @Input() uploadHandler: FileUploadHandler | undefined;
  @Input() autoUpload = false;

  @Input() actionLabel = 'Upload Files';
  @Input() uploadingLabel = 'Uploading...';
  @Input() retryLabel = 'Retry Failed Uploads';
  @Input() doneLabel = 'All Files Uploaded';
  @Input() browseLabel = 'Browse Files';
  @Input() emptyLabel = 'No files selected yet.';
  @Input() retryItemLabel = 'Retry';

  @Input() statusUploadCompleteLabel = 'Upload complete';
  @Input() statusFileReadyLabel = 'File ready for upload';
  @Input() statusMayNeedAttentionLabel = 'File may need attention';
  @Input() statusUploadFailedLabel = 'Upload failed';
  @Input() statusFileRejectedLabel = 'File rejected';
  @Input() statusUploadingLabel = 'Uploading file';
  @Input() statusReadyToUploadLabel = 'Ready to upload';
  @Input() statusPendingValidationLabel = 'Pending validation';

  @Input() fileTypeNotAllowedMessage = 'File type is not allowed.';

  @Output() filesChange = new EventEmitter<FileUploadItem[]>();
  @Output() fileRemoved = new EventEmitter<FileUploadItem>();

  items: FileUploadItem[] = [];

  disabled = false;
  isDragOver = false;

  private onChange: (value: FileUploadItem[]) => void = () => {};
  private onTouched: () => void = () => {};
  private uploadSub: Subscription | null = null;
  private currentUploadFile: File | null = null;
  private uploadQueueActive = false;

  private readonly cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

  writeValue(value: FileUploadItem[] | null): void {
    this.items = Array.isArray(value) ? [...value] : [];
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: FileUploadItem[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.uploadSub?.unsubscribe();
  }

  // --- Template events ---

  onBrowseFiles(input: HTMLInputElement): void {
    if (this.disabled) return;
    input.click();
  }

  onFileInputChange(event: Event): void {
    const target: HTMLInputElement | null = event.target as HTMLInputElement | null;
    if (!target?.files?.length) return;
    this.addFiles(target.files);
    target.value = '';
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    if (this.disabled) return;
    if (event.dataTransfer?.files?.length) {
      this.addFiles(event.dataTransfer.files);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.disabled) return;
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  @HostListener('blur')
  handleBlur(): void {
    this.onTouched();
  }

  removeFile(item: FileUploadItem): void {
    if (this.disabled) return;

    const wasUploading: boolean = this.currentUploadFile === item.file;
    const resumeQueue: boolean = wasUploading && this.uploadQueueActive;

    if (wasUploading) {
      this.uploadQueueActive = false;
      this.uploadSub?.unsubscribe();
      this.uploadSub = null;
      this.currentUploadFile = null;
    }

    this.items = this.items.filter((x) => x.file !== item.file);
    this.emitChange();
    this.fileRemoved.emit(item);
    this.cdr.markForCheck();

    if (resumeQueue) {
      this.uploadQueueActive = true;
      this.uploadNext();
    }
  }

  onUploadAction(): void {
    if (!this.hasUploadHandler || this.disabled) return;
    if (this.isUploading) return;

    if (this.hasRetryableErrors) {
      this.resetFailedUploads();
    }

    this.startUploadQueue();
  }

  retryFile(item: FileUploadItem): void {
    if (this.disabled) return;
    if (!this.canRetry(item)) return;

    this.updateItem(item.file, {
      status: 'pending',
      message: null,
      errorType: undefined,
    });

    this.startUploadQueue();
  }

  // --- Core logic ---

  private addFiles(fileList: FileList): void {
    const files: File[] = Array.from(fileList);
    const newValidItems: FileUploadItem[] = [];
    let validCount: number = this.countAcceptedItems();
    let didChange: boolean = false;
    const uploadEnabled: boolean = this.hasUploadHandler;

    let file: File;
    for (file of files) {
      const statusAndMessage: { status: FileUploadStatus; message: string | null } =
        this.validateFile(file);

      const resolvedStatus: FileUploadStatus =
        statusAndMessage.status === 'success'
          ? uploadEnabled
            ? 'pending'
            : 'success'
          : statusAndMessage.status;

      const item: FileUploadItem = {
        file,
        status: resolvedStatus,
        message: statusAndMessage.message,
        uploadId: null,
        errorType: statusAndMessage.status === 'error' ? 'validation' : undefined,
        attempts: 0,
      };

      if (statusAndMessage.status !== 'success') {
        this.items = [...this.items, item];
        didChange = true;
        continue;
      }

      if (this.maxFiles && validCount >= this.maxFiles) {
        break;
      }

      newValidItems.push(item);
      validCount += 1;
    }

    if (newValidItems.length) {
      if (this.multiple) {
        this.items = [...this.items, ...newValidItems];
      } else {
        const firstValid: FileUploadItem | undefined = newValidItems[0];
        if (firstValid) {
          if (this.currentUploadFile) {
            this.uploadQueueActive = false;
            this.uploadSub?.unsubscribe();
            this.uploadSub = null;
            this.currentUploadFile = null;
          }
          this.items = [firstValid];
        }
      }
      didChange = true;
    }

    if (didChange) this.emitChange();

    if (didChange && this.autoUpload && this.hasUploadHandler) {
      this.startUploadQueue();
    }
  }

  private validateFile(file: File): { status: FileUploadStatus; message: string | null } {
    if (this.maxFileSize && file.size > this.maxFileSize) {
      return {
        status: 'error',
        message: `File is too large. Max size is ${(this.maxFileSize / (1024 * 1024)).toFixed(1)} MB.`,
      };
    }

    if (!this.isFileTypeAllowed(file)) {
      return { status: 'error', message: this.fileTypeNotAllowedMessage };
    }

    return { status: 'success', message: null };
  }

  private isFileTypeAllowed(file: File): boolean {
    const acceptSource: string = this.accept?.trim() || '.pdf,.jpg,.jpeg,.png';

    const acceptParts: string[] = acceptSource
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

    if (!acceptParts.length) return true;

    const fileName: string = file.name.toLowerCase();
    const fileType: string = file.type.toLowerCase();

    return acceptParts.some((rule) => {
      if (rule.endsWith('/*')) {
        const group: string = rule.slice(0, -2).toLowerCase();
        return fileType.startsWith(group + '/');
      }
      if (rule.startsWith('.')) return fileName.endsWith(rule.toLowerCase());
      return fileType === rule.toLowerCase();
    });
  }

  setItemStatus(
    file: File,
    status: FileUploadStatus,
    message?: string | null,
    options?: { errorType?: FileUploadErrorType; uploadId?: string | null },
  ): void {
    this.updateItem(file, {
      status,
      message: message ?? null,
      errorType: options?.errorType,
      uploadId: options?.uploadId,
    });
  }

  private emitChange(): void {
    const validItems: FileUploadItem[] = this.items.filter((item) => item.status !== 'error');
    this.onChange(validItems);
    this.filesChange.emit(this.items);
  }

  // --- template helpers ---

  getStatusClass(item: FileUploadItem): string {
    switch (item.status) {
      case 'success':
        return 'file-row--success';
      case 'error':
        return 'file-row--error';
      case 'warning':
        return 'file-row--warning';
      case 'uploading':
        return 'file-row--uploading';
      default:
        return 'file-row--pending';
    }
  }

  getStatusIconClass(item: FileUploadItem): string {
    switch (item.status) {
      case 'success':
        return 'file-upload__status-icon--success';
      case 'warning':
        return 'file-upload__status-icon--warning';
      case 'error':
        return 'file-upload__status-icon--error';
      case 'uploading':
        return 'file-upload__status-icon--uploading';
      default:
        return 'file-upload__status-icon--pending';
    }
  }

  getStatusIconSymbol(item: FileUploadItem): string {
    switch (item.status) {
      case 'success':
        return '✓';
      case 'warning':
        return '!';
      case 'error':
        return '!';
      case 'uploading':
        return '↻';
      default:
        return '•';
    }
  }

  getStatusLabel(item: FileUploadItem): string {
    switch (item.status) {
      case 'success':
        return this.hasUploadHandler ? this.statusUploadCompleteLabel : this.statusFileReadyLabel;
      case 'warning':
        return this.statusMayNeedAttentionLabel;
      case 'error':
        return item.errorType === 'upload'
          ? this.statusUploadFailedLabel
          : this.statusFileRejectedLabel;
      case 'uploading':
        return this.statusUploadingLabel;
      case 'pending':
        return this.hasUploadHandler
          ? this.statusReadyToUploadLabel
          : this.statusPendingValidationLabel;
      default:
        return this.statusPendingValidationLabel;
    }
  }

  formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes)) return '';
    const mb: number = bytes / (1024 * 1024);
    if (mb >= 1) return `${mb.toFixed(1)} MB`;
    const kb: number = Math.max(1, Math.round(bytes / 1024));
    return `${kb} KB`;
  }

  private countAcceptedItems(): number {
    return this.items.filter((item) => item.status !== 'error').length;
  }

  get hasItems(): boolean {
    return this.items.length > 0;
  }

  get acceptAttr(): string | null {
    return this.accept || null;
  }

  get multipleAttr(): '' | null {
    return this.multiple ? '' : null;
  }

  get dropzoneClasses(): Record<string, boolean> {
    return {
      'file-upload__dropzone--disabled': this.disabled,
      'file-upload__dropzone--over': this.isDragOver,
    };
  }

  hasItemMessage(item: FileUploadItem): boolean {
    return !!item.message;
  }

  get hasUploadHandler(): boolean {
    return typeof this.uploadHandler === 'function';
  }

  get hasPendingUploads(): boolean {
    return this.items.some((item) => item.status === 'pending');
  }

  get hasUploadableItems(): boolean {
    return this.items.some((item) => item.status !== 'error');
  }

  get hasRetryableErrors(): boolean {
    return this.items.some((item) => item.status === 'error' && item.errorType === 'upload');
  }

  get hasValidationErrors(): boolean {
    return this.items.some((item) => item.status === 'error' && item.errorType === 'validation');
  }

  get isUploading(): boolean {
    return this.currentUploadFile !== null;
  }

  get actionButtonLabel(): string {
    if (this.isUploading) return this.uploadingLabel;
    if (this.hasRetryableErrors) return this.retryLabel;
    if (!this.hasUploadableItems) return this.actionLabel;
    if (this.hasValidationErrors) return this.actionLabel;
    if (this.hasPendingUploads) return this.actionLabel;
    if (this.hasUploadHandler) return this.doneLabel;
    return this.actionLabel;
  }

  get actionButtonDisabled(): boolean {
    if (this.disabled) return true;
    if (!this.hasUploadHandler) return true;
    if (this.isUploading) return true;
    if (this.hasRetryableErrors) return false;
    if (!this.hasUploadableItems) return true;
    return !this.hasPendingUploads;
  }

  canRetry(item: FileUploadItem): boolean {
    return (
      this.hasUploadHandler &&
      !this.disabled &&
      item.status === 'error' &&
      item.errorType === 'upload'
    );
  }

  getRemoveLabel(item: FileUploadItem): string {
    if (item.status === 'uploading') return 'Cancel upload';
    if (item.status === 'error' && item.errorType === 'upload') return 'Remove failed upload';
    return 'Remove file';
  }

  private updateItem(file: File, patch: Partial<FileUploadItem>): void {
    let didUpdate: boolean = false;
    this.items = this.items.map((item) => {
      if (item.file !== file) return item;
      didUpdate = true;
      return { ...item, ...patch };
    });

    if (didUpdate) {
      this.emitChange();
      this.cdr.markForCheck();
    }
  }

  private startUploadQueue(): void {
    if (!this.hasUploadHandler || this.disabled) return;
    this.uploadQueueActive = true;
    this.uploadNext();
  }

  private uploadNext(): void {
    if (!this.hasUploadHandler || this.disabled) {
      this.uploadQueueActive = false;
      return;
    }

    if (this.currentUploadFile) return;

    const nextItem: FileUploadItem | undefined = this.items.find(
      (item) => item.status === 'pending',
    );
    if (!nextItem) {
      this.uploadQueueActive = false;
      this.cdr.markForCheck();
      return;
    }

    const attempt: number = (nextItem.attempts ?? 0) + 1;
    this.currentUploadFile = nextItem.file;

    this.updateItem(nextItem.file, {
      status: 'uploading',
      message: null,
      errorType: undefined,
      attempts: attempt,
    });

    let upload$: ReturnType<FileUploadHandler>;
    try {
      upload$ = this.uploadHandler!({ ...nextItem, status: 'uploading', attempts: attempt });
    } catch (err) {
      this.handleUploadFailure(nextItem.file, err as UploadError);
      this.currentUploadFile = null;
      if (this.uploadQueueActive) this.uploadNext();
      return;
    }

    this.uploadSub = upload$
      .pipe(
        finalize(() => {
          this.uploadSub = null;
          this.currentUploadFile = null;
          if (this.uploadQueueActive) this.uploadNext();
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (uploadId: string) => {
          const cleaned: string = (uploadId ?? '').trim();
          if (!cleaned) {
            this.updateItem(nextItem.file, {
              status: 'error',
              message: 'Upload response returned an empty identifier.',
              errorType: 'upload',
            });
            return;
          }

          this.updateItem(nextItem.file, {
            status: 'success',
            uploadId: cleaned,
            message: null,
            errorType: undefined,
          });
        },
        error: (err: UploadError) => {
          this.handleUploadFailure(nextItem.file, err);
        },
      });
  }

  private resetFailedUploads(): void {
    let didUpdate: boolean = false;
    this.items = this.items.map((item) => {
      if (item.status !== 'error' || item.errorType !== 'upload') return item;
      didUpdate = true;
      return { ...item, status: 'pending', message: null, errorType: undefined };
    });

    if (didUpdate) {
      this.emitChange();
      this.cdr.markForCheck();
    }
  }

  private handleUploadFailure(file: File, err: UploadError): void {
    this.updateItem(file, {
      status: 'error',
      message: this.resolveUploadError(err),
      errorType: 'upload',
    });
  }

  private resolveUploadError(err: UploadError): string {
    if (!err) return 'Upload failed.';
    if (typeof err === 'string') return err;
    if (err instanceof Error) return err.message || 'Upload failed.';

    if (typeof err === 'object' && err) {
      if ('message' in err) {
        const message: string | undefined = (err as { message?: string }).message;
        if (typeof message === 'string' && message.trim()) return message;
      }

      if ('error' in err) {
        const nestedMessage: string | undefined = (err as { error?: { message?: string } }).error
          ?.message;
        if (typeof nestedMessage === 'string' && nestedMessage.trim()) return nestedMessage;
      }
    }

    return 'Upload failed.';
  }
}
