import { Composition, Still } from 'remotion';
import { JarArt, ToffeeArt } from './toffee/Rewards';
import { SparkleArt } from './toffee/Sparkle';
import { SpinTest } from './toffee/SpinTest';
import { SHEET, ToffeeStyleSheet } from './toffee/ToffeeStyles';

export const Root: React.FC = () => (
  <>
    <Still id="ToffeeStyleA" component={ToffeeStyleSheet} defaultProps={{ look: 'glossy' as const }} {...SHEET} />
    <Still id="ToffeeStyleB" component={ToffeeStyleSheet} defaultProps={{ look: 'soft' as const }} {...SHEET} />
    <Still id="ToffeeStyleChosen" component={ToffeeStyleSheet} defaultProps={{ look: 'toy' as const }} {...SHEET} />
    <Composition id="SpinTest" component={SpinTest} defaultProps={{ look: 'soft' as const }} width={720} height={1280} fps={30} durationInFrames={60} />
    {/* reward art, rendered at twice the largest size the app needs and scaled down by the script */}
    <Still id="ToffeeStill" component={ToffeeArt} defaultProps={{ colour: 'mango' as const, shadow: true }} width={576} height={576} />
    <Composition id="ToffeeSpin" component={ToffeeArt} defaultProps={{ colour: 'mango' as const, shadow: false }} width={480} height={480} fps={30} durationInFrames={24} />
    <Still id="SparkleStill" component={SparkleArt} width={192} height={192} />
    <Still id="JarStill" component={JarArt} defaultProps={{ fill: 4 }} width={528} height={528} />
  </>
);
