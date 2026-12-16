import type { CSSProperties } from 'react';
import type { StoryFn } from '@storybook/react';
import type { TTooltipProps } from '@ab.uitools/ui-library/components/Tooltip/types';

import { Positions } from '@ab.uitools/ui-library/components/Tooltip/types';
import { Tooltip as _Tooltip } from '@ab.uitools/ui-library/components/Tooltip';
import { IconInfo } from '@ab.uitools/ui-library/components/SVGIcons/IconInfo';

export default {
  title: 'Tooltip',
  component: _Tooltip,
  argTypes: {
    position: {
      options: [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
        'middle-left',
        'middle-right',
      ],
      control: { type: 'radio' },
    },
    size: {
      options: ['large', 'small'],
      control: { type: 'radio' },
    },
  },
};

const Template: StoryFn<TTooltipProps> = args => {
  return (
    <div
      style={{
        backgroundColor: 'grey',
        width: 100,
        height: 100,
        position: 'absolute',
        top: 200,
        left: 400,
      }}
    >
      <_Tooltip
        {...args}
        id="ooooo"
        timer={1000}
        // position="bottom-left"
      />
      <div id="ooooo">Hover on me</div>
    </div>
  );
};

export const Tooltip = Template.bind({});

Tooltip.args = {
  text: 'Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text Prompt text',
  // position: 'top-right',
  size: 'large',
};

const COMPASS = [
  Positions.TOP_LEFT,
  Positions.TOP_CENTER,
  Positions.TOP_RIGHT,
  Positions.MIDDLE_LEFT,
  null,
  Positions.MIDDLE_RIGHT,
  Positions.BOTTOM_LEFT,
  Positions.BOTTOM_CENTER,
  Positions.BOTTOM_RIGHT,
];

const AllPositionsTemplate: StoryFn<TTooltipProps> = args => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 120px)', gap: '100px 160px', padding: '80px 200px' }}>
    {COMPASS.map((position, index) =>
      position ? (
        <div key={position}>
          <div id={`all-positions-${position}`} style={{ padding: 8, border: '1px dashed grey', textAlign: 'center' }}>
            {position}
          </div>
          <_Tooltip {...args} id={`all-positions-${position}`} position={position} />
        </div>
      ) : (
        <div key={index} />
      )
    )}
  </div>
);

export const AllPositions = AllPositionsTemplate.bind({});

AllPositions.args = {
  text: 'Prompt text',
  size: 'large',
  hovered: true,
};

const EDGES: { position: Positions; style: CSSProperties }[] = [
  { position: Positions.TOP_RIGHT, style: { top: 8, left: 8 } },
  { position: Positions.TOP_CENTER, style: { top: 8, left: '50%' } },
  { position: Positions.TOP_LEFT, style: { top: 8, right: 8 } },
  { position: Positions.MIDDLE_LEFT, style: { top: '50%', left: 8 } },
  { position: Positions.MIDDLE_RIGHT, style: { top: '50%', right: 8 } },
  { position: Positions.BOTTOM_RIGHT, style: { bottom: 8, left: 8 } },
  { position: Positions.BOTTOM_CENTER, style: { bottom: 8, left: '50%' } },
  { position: Positions.BOTTOM_LEFT, style: { bottom: 8, right: 8 } },
];

const ViewportEdgesTemplate: StoryFn<TTooltipProps> = args => (
  <>
    {EDGES.map(({ position, style }) => (
      <div key={position} style={{ position: 'fixed', ...style }}>
        <IconInfo id={`edge-${position}`} size="xsmall" type="tertiary" />
        <_Tooltip {...args} id={`edge-${position}`} position={position} />
      </div>
    ))}
  </>
);

export const ViewportEdges = ViewportEdgesTemplate.bind({});

ViewportEdges.args = {
  text: 'Prompt text Prompt text Prompt text',
  size: 'large',
  hovered: true,
};

const InsideContainersTemplate: StoryFn<TTooltipProps> = args => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 48, padding: 80 }}>
    <div style={{ width: 260, height: 220, overflow: 'auto', border: '1px solid grey' }}>
      {Array.from({ length: 20 }, (_, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8 }}>
          <span>Scroll row {index + 1}</span>
          <IconInfo id={`scroll-row-${index}`} size="xsmall" type="tertiary" />
          <_Tooltip {...args} id={`scroll-row-${index}`} />
        </div>
      ))}
    </div>
    <div style={{ width: 260, overflow: 'hidden', transform: 'translateX(24px)', border: '1px solid grey' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: 8 }}>
        <span>transform + overflow: hidden</span>
        <IconInfo id="transformed-icon" size="xsmall" type="tertiary" />
        <_Tooltip {...args} id="transformed-icon" />
      </div>
    </div>
  </div>
);

export const InsideContainers = InsideContainersTemplate.bind({});

InsideContainers.args = {
  text: 'Prompt text Prompt text Prompt text Prompt text',
  position: Positions.TOP_CENTER,
  size: 'large',
};
