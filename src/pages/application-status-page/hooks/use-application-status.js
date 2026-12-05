import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMyVerificationStatus } from '../../../hooks/verification/use-verification';
import {
  ONBOARDING_PROGRESS,
  REVIEW_TIMELINE_STEPS,
} from '../data/application-status-data';

/**
 * ApplicationStatusPage hook connected to GET /verification/me.
 */
export function useApplicationStatus({ onBackToLogin } = {}) {
  const verificationQuery = useMyVerificationStatus();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isDetailsExpanded, setIsDetailsExpanded] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [showStandaloneNotice, setShowStandaloneNotice] = useState(false);
  const copyTimerRef = useRef(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const application = useMemo(() => {
    const data = verificationQuery.data;
    const latest = data?.latest || {};
    return {
      referenceId: latest.id ? `VR-${latest.id}` : '',
      statusKey: data?.isVerified ? 'approved' : latest.status === 'REJECTED' ? 'rejected' : 'in_review',
      submittedChecklistIds: Array.isArray(data?.submittedChecklistIds)
        ? data.submittedChecklistIds
        : [],
      status: latest.status || (data?.isVerified ? 'APPROVED' : data ? 'PENDING' : ''),
      isVerified: Boolean(data?.isVerified),
      rejectionReason: latest.rejectReason || latest.reason || latest.rejectionReason || '',
    };
  }, [verificationQuery.data]);

  const openHelp = useCallback(() => setIsHelpOpen(true), []);
  const closeHelp = useCallback(() => setIsHelpOpen(false), []);

  const toggleDetails = useCallback(() => {
    setIsDetailsExpanded((prev) => !prev);
  }, []);

  const copyReferenceId = useCallback(async () => {
    const value = application.referenceId;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedRef(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedRef(false), 2400);
    } catch {
      setCopiedRef(false);
    }
  }, [application.referenceId]);

  const handleBackToLogin = useCallback(() => {
    if (typeof onBackToLogin === 'function') {
      onBackToLogin();
      return;
    }

    setShowStandaloneNotice(true);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setShowStandaloneNotice(false), 5000);
  }, [onBackToLogin]);

  const dismissStandaloneNotice = useCallback(() => {
    setShowStandaloneNotice(false);
  }, []);

  return {
    progress: ONBOARDING_PROGRESS,
    application,
    isLoadingStatus: verificationQuery.isLoading,
    timelineSteps: REVIEW_TIMELINE_STEPS,
    isHelpOpen,
    openHelp,
    closeHelp,
    isDetailsExpanded,
    toggleDetails,
    copiedRef,
    copyReferenceId,
    showStandaloneNotice,
    dismissStandaloneNotice,
    handleBackToLogin,
  };
}

export default useApplicationStatus;
