import type { StoryFn } from '@storybook/react';
import type { TModalConfirmationPropTypes, TModalPropTypes } from '@ab.uitools/ui-library/components/Modal/types';

import { useState } from 'react';
import IconDelete from '@ab.uitools/ui-library/components/SVGIcons/IconDelete';
import { Modal as _Modal } from '@ab.uitools/ui-library/components/Modal';
import { ModalConfirmation as _ModalConfirmation } from '@ab.uitools/ui-library/components/Modal';

export default {
  title: 'Modal',
  component: _Modal,
  argTypes: {
    size: {
      options: ['full', '3xlarge', '2xlarge', 'xlarge', 'large', 'medium', 'small'],
      control: { type: 'radio' },
    },
    position: {
      options: ['top', 'center'],
      control: { type: 'select' },
    },
  },
};

const Template: StoryFn<TModalPropTypes> = args => {
  const [isOpen, setIsOpen] = useState(false);
  const closeModal = () => setIsOpen(false);
  const openModal = () => setIsOpen(true);
  return (
    <div>
      <p onClick={openModal}>click here </p>
      <_Modal
        {...args}
        onClose={closeModal}
        isOpen={isOpen}
        onSubmit={() => {
          closeModal();
          console.log('submit');
        }}
        buttonProps={{
          confirm: {
            buttonText: 'Save',
            buttonActionType: 'submit',
          },
        }}
        checkProps={{ label: 'Check Label' }}
      >
        <div>Modal content</div>
      </_Modal>
    </div>
  );
};
export const Modal = Template.bind({});

Modal.args = {
  position: 'center',
  size: 'medium',
  titleProps: {
    title: 'Title',
    size: 'small',
  },
  subtitle: 'Subtitle',
  closeIcon: true,
  confirmBtnTooltipText: 'Confirm',
};

const ModalConfirmationTemplate: StoryFn<TModalConfirmationPropTypes> = args => {
  const [isOpen, setIsOpen] = useState(false);
  const closeModal = () => setIsOpen(false);
  const openModal = () => setIsOpen(true);
  return (
    <div>
      <p onClick={openModal}>click here </p>
      <_ModalConfirmation
        {...args}
        iconProps={{
          Component: IconDelete,
          type: 'warning-light',
        }}
        onClose={closeModal}
        isOpen={isOpen}
        onSubmit={() => {
          closeModal();
          console.log('submit');
        }}
        isFooterInline={false}
        buttonProps={{
          confirm: {
            buttonText: 'Delete the card',
            buttonActionType: 'submit',
          },
          deactivate: { buttonText: 'Deactivate' },
          cancel: { buttonText: 'Cancel', type: 'tertiary' },
        }}
      />
    </div>
  );
};
export const ModalConfirmation = ModalConfirmationTemplate.bind({});

ModalConfirmation.args = {
  size: 'small',
  title: 'Title text',
  subtitle: 'This is your subtitle that will give you more context',
  isFooterInline: true,
};
