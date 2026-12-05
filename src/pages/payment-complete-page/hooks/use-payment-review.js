import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getLocalizedApiErrorMessage } from '../../../services/api/error-handler';
import { REVIEW_COMMENT_MAX_LENGTH } from '../data/payment-complete-data';

/**
 * State manager for the post-payment assistant review flow.
 */
export function usePaymentReview({ existingReview = null, onSubmitReview, onSkipReview } = {}) {
  const { t, i18n } = useTranslation(['dashboard', 'common']);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState('');
  const [reviewStatus, setReviewStatus] = useState('idle'); // 'idle' | 'submitting' | 'submitted' | 'skipped'
  const [submittedReview, setSubmittedReview] = useState(null);

  const handleRatingChange = (nextRating) => {
    setRating(nextRating);
    if (validationError) {
      setValidationError('');
    }
  };

  const handleCommentChange = (value) => {
    setComment(value.slice(0, REVIEW_COMMENT_MAX_LENGTH));
  };

  const formatSubmittedTime = useCallback(
    (dateInput = new Date()) => {
      try {
        const locale = i18n.resolvedLanguage === 'ar' ? 'ar-EG-u-ca-gregory-nu-latn' : 'en-US';
        return new Intl.DateTimeFormat(locale, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(new Date(dateInput));
      } catch {
        return new Date(dateInput).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      }
    },
    [i18n.resolvedLanguage]
  );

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
          getLocalizedApiErrorMessage(err, t) || t('paymentComplete.review.errorSubmitFailed')
        );
        setReviewStatus('idle');
        return false;
      }
    }

    setReviewStatus('idle');
    setValidationError(t('paymentComplete.review.errorSubmitFailed'));
    return false;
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

  const resolvedSubmittedReview =
    submittedReview ||
    (existingReview
      ? {
          rating: Number(existingReview.rating) || 5,
          comment: existingReview.comment || '',
          submittedAt: formatSubmittedTime(existingReview.createdAt || new Date()),
        }
      : null);

  const resolvedReviewStatus =
    reviewStatus === 'submitted' || existingReview ? 'submitted' : reviewStatus;

  return {
    rating,
    comment,
    validationError,
    reviewStatus: resolvedReviewStatus,
    submittedReview: resolvedSubmittedReview,
    handleRatingChange,
    handleCommentChange,
    handleSubmit,
    handleSkip,
    handleReopenForm,
  };
}

export default usePaymentReview;
