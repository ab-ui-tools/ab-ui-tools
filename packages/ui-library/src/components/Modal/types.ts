import type { ReactElement, ReactNode } from 'react';

import { JSX } from 'react';

import type { ISVGIconProps } from '../SVGIcons/types';
import type { TCheckboxProps } from '../Checkbox/types';
import type { TButtonPropTypes } from '../Button/types';

export interface TModalPropTypes {
  dataIdPrefix?: string;
  closeOnOutsideClick?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  titleProps?: {
    title?: ReactElement | string;
    size?: 'large' | 'small';
  };
  subtitle?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge' | '2xlarge' | '3xlarge' | 'full';
  buttonProps?: {
    cancel?: TButtonPropTypes;
    confirm?: TButtonPropTypes;
  };
  renderCustomFooter?: ReactNode;
  checkProps?: TCheckboxProps;
  closeIcon?: boolean;
  children?: ReactNode;
  className?: string;
  confirmBtnTooltipText?: string;
  hasCancelBtn?: boolean;
  position?: 'top' | 'center';
}

export interface TModalConfirmationPropTypes {
  dataIdPrefix?: string;
  closeOnOutsideClick?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  title?: string;
  subtitle?: string;
  size?: 'small' | 'large';
  buttonProps?: {
    cancel?: TButtonPropTypes;
    deactivate?: TButtonPropTypes;
    confirm: TButtonPropTypes;
  };
  isFooterInline?: boolean;
  iconProps?: ISVGIconProps;
  className?: string;
  children?: ReactNode;
}
