import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSubmitVerification } from '../../../hooks/verification/use-verification';
import { normalizeApiError } from '../../../services/api/error-handler';
import { useAuthStore } from '../../../store/auth-store';
import {
  DOCUMENT_TYPES,
  ONBOARDING_PROGRESS,
  UPLOAD_CONSTRAINTS,
} from '../data/identity-verification-data';

const INITIAL_FILES = {
  front: null,
  back: null,
  selfie: null,
};

const INITIAL_ERRORS = {
  front: null,
  back: null,
  selfie: null,
};

export function formatFileSize(bytes, t) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) {
    return t
      ? t('identityVerification.upload.bytes', { value: bytes })
      : `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    const kb = (bytes / 1024).toFixed(1);
    return t ? t('identityVerification.upload.kb', { value: kb }) : `${kb} KB`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(2);
  return t ? t('identityVerification.upload.mb', { value: mb }) : `${mb} MB`;
}

function validateUploadFile(file) {
  if (!file) {
    return { key: 'identityVerification.validation.selectFile' };
  }

  if (!UPLOAD_CONSTRAINTS.acceptedMimeTypes.includes(file.type)) {
    return { key: 'identityVerification.validation.unsupportedFormat' };
  }

  if (file.size > UPLOAD_CONSTRAINTS.maxFileSizeBytes) {
    return {
      key: 'identityVerification.validation.fileTooLarge',
      params: { maxLabel: UPLOAD_CONSTRAINTS.maxFileSizeLabel },
    };
  }

  return null;
}

/**
 * Identity Verification hook connected to POST /verification (multipart/form-data).
 */
export function useIdentityVerification({ onContinue } = {}) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const submitVerificationMutation = useSubmitVerification();

  const [documentTypeId, setDocumentTypeId] = useState(DOCUMENT_TYPES[0].id);
  const [files, setFiles] = useState(INITIAL_FILES);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [statusNotice, setStatusNotice] = useState(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const filesRef = useRef(files);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      Object.values(filesRef.current).forEach((entry) => {
        if (entry?.previewUrl) {
          URL.revokeObjectURL(entry.previewUrl);
        }
      });
    };
  }, []);

  const activeDocumentType = useMemo(
    () =>
      DOCUMENT_TYPES.find((item) => item.id === documentTypeId) ||
      DOCUMENT_TYPES[0],
    [documentTypeId]
  );

  const handleDocumentTypeChange = useCallback((nextTypeId) => {
    setDocumentTypeId(nextTypeId);
    setStatusNotice(null);

    const nextType = DOCUMENT_TYPES.find((item) => item.id === nextTypeId);
    if (nextType && !nextType.requiresBack) {
      setErrors((prev) => ({ ...prev, back: null }));
    }
  }, []);

  const handleSelectFile = useCallback((slot, file) => {
    if (!file) return;

    const validationError = validateUploadFile(file);
    if (validationError) {
      setErrors((prev) => ({ ...prev, [slot]: validationError }));
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setFiles((prev) => {
      if (prev[slot]?.previewUrl) {
        URL.revokeObjectURL(prev[slot].previewUrl);
      }

      return {
        ...prev,
        [slot]: {
          file,
          name: file.name,
          size: file.size,
          previewUrl,
        },
      };
    });

    setErrors((prev) => ({ ...prev, [slot]: null }));
    setStatusNotice(null);
  }, []);

  const handleRemoveFile = useCallback((slot) => {
    setFiles((prev) => {
      if (prev[slot]?.previewUrl) {
        URL.revokeObjectURL(prev[slot].previewUrl);
      }
      return {
        ...prev,
        [slot]: null,
      };
    });

    setErrors((prev) => ({ ...prev, [slot]: null }));
  }, []);

  const requiredSlots = useMemo(() => {
    const slots = ['front'];
    if (activeDocumentType.requiresBack) {
      slots.push('back');
    }
    slots.push('selfie');
    return slots;
  }, [activeDocumentType.requiresBack]);

  const completedRequiredCount = useMemo(
    () => requiredSlots.filter((slot) => Boolean(files[slot])).length,
    [files, requiredSlots]
  );

  const isFormComplete = completedRequiredCount === requiredSlots.length;

  const handleContinue = useCallback(
    async (event) => {
      if (event) {
        event.preventDefault();
      }
      if (submitVerificationMutation.isPending) return false;

      const nextErrors = {
        front: null,
        back: null,
        selfie: null,
      };

      if (!files.front) {
        nextErrors.front = {
          key: 'identityVerification.validation.missingFront',
          docTypeId: activeDocumentType.id,
          labelField: 'frontLabel',
        };
      }

      if (activeDocumentType.requiresBack && !files.back) {
        nextErrors.back = {
          key: 'identityVerification.validation.missingBack',
          docTypeId: activeDocumentType.id,
          labelField: 'backLabel',
        };
      }

      if (!files.selfie) {
        nextErrors.selfie = {
          key: 'identityVerification.validation.missingSelfie',
        };
      }

      const hasErrors = Object.values(nextErrors).some(Boolean);

      if (hasErrors) {
        setErrors(nextErrors);
        setStatusNotice({
          type: 'error',
          key: 'identityVerification.validation.missingAllRequired',
        });
        return false;
      }

      setErrors(INITIAL_ERRORS);
      setStatusNotice(null);

      if (isAuthenticated) {
        try {
          await submitVerificationMutation.mutateAsync({
            front: files.front?.file,
            back: files.back?.file,
            selfie: files.selfie?.file,
          });
        } catch (error) {
          const apiError = normalizeApiError(error);
          setStatusNotice({
            type: 'error',
            key: apiError.messageKey || 'common:errors.generic',
          });
          return false;
        }
      }

      if (typeof onContinue === 'function') {
        onContinue({ documentTypeId: activeDocumentType.id, files });
      }
      return true;
    },
    [activeDocumentType, files, isAuthenticated, onContinue, submitVerificationMutation]
  );

  const handleBack = useCallback(() => {
    setStatusNotice({
      type: 'info',
      key: 'identityVerification.validation.backNotice',
      step: ONBOARDING_PROGRESS.currentStep - 1,
    });
  }, []);

  const dismissNotice = useCallback(() => {
    setStatusNotice(null);
  }, []);

  return {
    activeDocumentType,
    documentTypeId,
    files,
    errors,
    statusNotice,
    completedRequiredCount,
    requiredCount: requiredSlots.length,
    isFormComplete,
    isSubmitting: submitVerificationMutation.isPending,
    isHelpOpen,
    setIsHelpOpen,
    handleDocumentTypeChange,
    handleSelectFile,
    handleRemoveFile,
    handleContinue,
    handleBack,
    dismissNotice,
  };
}

export default useIdentityVerification;
