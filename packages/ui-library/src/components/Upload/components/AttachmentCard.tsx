import type { ReactElement } from 'react';

import React, { useCallback } from 'react';
import classnames from 'classnames';

import type { TAttachmentCardProps } from '../types';
import type { TClickEventType } from '../../../types/globalTypes';

import { getFileTypeConfig, formatFileSize } from '../utils';
import { UploadFileStatus } from '../types';
import { Text } from '../../Text';
import IconSpinner from '../../SVGIcons/IconSpinner';
import IconDismissCircle from '../../SVGIcons/IconDismissCircle';
import IconDismiss from '../../SVGIcons/IconDismiss';
import IconDelete from '../../SVGIcons/IconDelete';
import IconCheckmarkCircle from '../../SVGIcons/IconCheckmarkCircle';
import IconArrowDownload from '../../SVGIcons/IconArrowDownload';
import IconArrowClockwise from '../../SVGIcons/IconArrowClockwise';
import { Progress } from '../../Progress';
import { Image } from '../../Image';
import { ButtonIcon } from '../../ButtonIcon';

const clampProgress = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));

export const AttachmentCard = (props: TAttachmentCardProps): ReactElement => {
  const {
    file,
    disabled,
    downloaded,
    downloadedLabel = 'Ներբեռնված',
    uploadFailedLabel = 'Ներբեռնումը ձախողվեց',
    retryAriaLabel = 'Կրկնել',
    removeAriaLabel = 'Հեռացնել',
    downloadAriaLabel = 'Ներբեռնել',
    uploadingAriaLabel = 'Ներբեռնվում է',
    fullWidth,
    onRemove,
    onDownload,
    onRetry,
    onClick,
  } = props;

  const { name, size, progress, status, errorMessage } = file;
  const config = getFileTypeConfig(name);

  const hasProgress = typeof progress === 'number' && progress >= 0 && progress < 100;
  const isUploading = status === UploadFileStatus.uploading || (hasProgress && status !== UploadFileStatus.error);
  const isError = status === UploadFileStatus.error;

  const canRemove = !disabled && Boolean(onRemove);
  const canDownload = !isUploading && !isError && Boolean(onDownload);
  const canRetry = isError && !disabled && Boolean(onRetry);

  const handleRemove = useCallback(
    (event: TClickEventType) => {
      event.stopPropagation();
      onRemove?.(file);
    },
    [file, onRemove]
  );

  const handleDownload = useCallback(
    (event: TClickEventType) => {
      event.stopPropagation();
      onDownload?.(file);
    },
    [file, onDownload]
  );

  const handleRetry = useCallback(
    (event: TClickEventType) => {
      event.stopPropagation();
      onRetry?.(file);
    },
    [file, onRetry]
  );

  const handleClick = useCallback(() => {
    if (isUploading || isError || disabled) return;
    onClick?.(file);
  }, [disabled, file, isError, isUploading, onClick]);

  const progressValue = clampProgress(progress ?? 0);

  return (
    <div
      className={classnames('attachment-card', {
        'attachment-card--disabled': disabled,
        'attachment-card--error': isError,
        'attachment-card--uploading': isUploading,
        'attachment-card--interactive': Boolean(onClick) && !disabled && !isUploading && !isError,
      })}
      onClick={handleClick}
    >
      <Image imagePath={config.src} className={'attachment-card__icon'} />

      <div className="attachment-card__info">
        <Text weight="semibold" className="attachment-card__name" title={name}>
          {name}
        </Text>

        <div className="attachment-card__meta">
          {typeof size === 'number' && size > 0 ? (
            <Text type="tertiary" className="attachment-card__meta__text attachment-card__file-size">
              {formatFileSize(size)}
            </Text>
          ) : null}

          {isUploading ? (
            <Progress type={'linear'} percent={progressValue} className={'attachment-card__progress'} noText={true} />
          ) : null}

          {isError ? (
            <span className="attachment-card__status">
              <IconDismissCircle size="xsmall" type="danger-light" />
              <Text type="danger-light" className={'attachment-card__meta__text'}>
                {errorMessage || uploadFailedLabel}
              </Text>
            </span>
          ) : null}

          {!isError && !isUploading && downloaded ? (
            <span className="attachment-card__status">
              <IconCheckmarkCircle size="xsmall" type="brand-light" />
              <Text type="brand-light" className={'attachment-card__meta__text'}>
                {downloadedLabel}
              </Text>
            </span>
          ) : null}
        </div>
      </div>

      <div className="attachment-card__actions">
        {isUploading ? (
          canRemove ? (
            <ButtonIcon aria-label={removeAriaLabel} iconProps={{ Component: IconDismiss }} onClick={handleRemove} />
          ) : (
            <ButtonIcon
              aria-label={uploadingAriaLabel}
              className="attachment-card__spinner"
              iconProps={{ Component: IconSpinner }}
            />
          )
        ) : (
          <>
            {canRetry ? (
              <ButtonIcon
                aria-label={retryAriaLabel}
                iconProps={{ Component: IconArrowClockwise }}
                onClick={handleRetry}
              />
            ) : null}
            {canDownload ? (
              <ButtonIcon
                aria-label={downloadAriaLabel}
                iconProps={{ Component: IconArrowDownload }}
                onClick={handleDownload}
              />
            ) : null}
            {canRemove ? (
              <ButtonIcon aria-label={removeAriaLabel} iconProps={{ Component: IconDelete }} onClick={handleRemove} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};
