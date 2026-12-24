import { Composition, Still } from 'remotion';
import { SpinTest } from './toffee/SpinTest';
import { SHEET, ToffeeStyleSheet } from './toffee/ToffeeStyles';

export const Root: React.FC = () => (
  <>
    <Still id="ToffeeStyleA" component={ToffeeStyleSheet} defaultProps={{ look: 'glossy' as const }} {...SHEET} />
    <Still id="ToffeeStyleB" component={ToffeeStyleSheet} defaultProps={{ look: 'soft' as const }} {...SHEET} />
    <Composition id="SpinTest" component={SpinTest} defaultProps={{ look: 'soft' as const }} width={720} height={1280} fps={30} durationInFrames={60} />
  </>
);
