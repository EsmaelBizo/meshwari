import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { REVIEW_COMMENT_MAX_LENGTH } from '../data/payment-complete-data';

/**
 * Local state manager for the optional post-payment assistant review flow.
 * Supports pluggable onSubmitReview and onSkipReview callbacks for future API integration.
 */
export function usePaymentReview({ onSubmitReview, onSkipReview } = {}) {
  const { t, i18n } = useTranslation('dashboard');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState('');
  const [reviewStatus, setReviewStatus] = useState('idle'); // 'idle' | 'submitting' | 'submitted' | 'skipped'
  const [submittedReview, setSubmittedReview] = useState(null);
  const submitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleRatingChange = (nextRating) => {
    setRating(nextRating);
    if (validationError) {
      setValidationError('');
    }
  };

  const handleCommentChange = (value) => {
    setComment(value.slice(0, REVIEW_COMMENT_MAX_LENGTH));
  };

  const formatSubmittedTime = () => {
    try {
      const locale = i18n.resolvedLanguage === 'ar' ? 'ar-EG-u-ca-gregory-nu-latn' : 'en-US';
      return new Intl.DateTimeFormat(locale, {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
  };

  const handleSubmit = async (event) => {
    if (event) {
      event.preventDefault();
    }

    if (reviewStatus === 'submitting') {
      return false;
    }

    if (rating < 1 || rating > 5) {
      setValidationError(t('paymentComplete.review.errorNoRating'));
      return false;
    }

    setValidationError('');
    setReviewStatus('submitting');

    const payload = {
      rating,
      comment: comment.trim(),
      submittedAt: formatSubmittedTime(),
    };

    if (typeof onSubmitReview === 'function') {
      try {
        await onSubmitReview(payload);
        setSubmittedReview(payload);
        setReviewStatus('submitted');
        return true;
      } catch (err) {
        setValidationError(
          err?.message || t('paymentComplete.review.errorSubmitFailed')
        );
        setReviewStatus('idle');
        return false;
      }
    }

    submitTimerRef.current = window.setTimeout(() => {
      setSubmittedReview(payload);
      setReviewStatus('submitted');
    }, 350);

    return true;
  };

  const handleSkip = () => {
    if (reviewStatus === 'submitting') return;
    setValidationError('');
    setReviewStatus('skipped');
    if (typeof onSkipReview === 'function') {
      onSkipReview();
    }
  };

  const handleReopenForm = () => {
    setValidationError('');
    setReviewStatus('idle');
  };

  return {
    rating,
    comment,
    validationError,
    reviewStatus,
    submittedReview,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
    handleSkip,
    handleReopenForm,
  };
}

export default usePaymentReview;
