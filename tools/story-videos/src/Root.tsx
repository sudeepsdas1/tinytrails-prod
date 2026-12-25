import { Composition, Still } from 'remotion';
import { GIFT_SHEET, GiftArt, GiftBoxArt, GiftSheet } from './gifts/Gifts';
import { RoomTop, ShelfPlank, TrophyArt, WallTile } from './gifts/Room';
import { JarArt, ToffeeArt } from './toffee/Rewards';
import { SparkleArt } from './toffee/Sparkle';
import { CloudButtonArt } from './stories/CloudButton';
import { StoryArt } from './stories/StoryArt';
import { SpinTest } from './toffee/SpinTest';
import { SHEET, ToffeeStyleSheet } from './toffee/ToffeeStyles';
import { BuddyPoseArt, PlayButtonArt, StoryEntryArt, ToyBlockArt } from './ui/UiArt';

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
    <Still id="GiftSheet" component={GiftSheet} {...GIFT_SHEET} />
    <Still id="GiftStill" component={GiftArt} defaultProps={{ id: 'ball', shadow: true }} width={480} height={480} />
    <Composition id="GiftSpin" component={GiftArt} defaultProps={{ id: 'ball', shadow: false }} width={400} height={400} fps={30} durationInFrames={24} />
    <Still id="GiftBoxStill" component={GiftBoxArt} defaultProps={{ golden: false, ribbon: 0 }} width={600} height={600} />
    <Composition id="GiftBoxOpen" component={GiftBoxArt} defaultProps={{ golden: false, ribbon: 3 }} width={600} height={600} fps={30} durationInFrames={12} />
    <Still id="WallTile" component={WallTile} width={540} height={540} />
    <Still id="RoomTop" component={RoomTop} width={1080} height={720} />
    <Still id="ShelfPlank" component={ShelfPlank} width={1080} height={150} />
    {/* story pictures: scenes are 4:5 (the player's picture frame), covers and answer pictures square */}
    <Still id="StoryStill" component={StoryArt} defaultProps={{ story: 'rhyme-twinkle', part: '1' }} width={960} height={1200} />
    <Still id="CloudButton" component={CloudButtonArt} width={600} height={480} />
    {/* polish round: the trail's play button and Stories entry (two options each), the day screen's buddy */}
    <Still id="PlayButton" component={PlayButtonArt} defaultProps={{ style: 'gumdrop' as const }} width={600} height={600} />
    <Still id="StoryEntry" component={StoryEntryArt} defaultProps={{ kind: 'tree' as const }} width={640} height={640} />
    <Still id="BuddyPose" component={BuddyPoseArt} defaultProps={{ kind: 'owl', pose: 'idle' as const }} width={600} height={600} />
    <Still id="ToyBlock" component={ToyBlockArt} defaultProps={{ tone: 'coral' as const, style: 'classic' as const, mask: false }} width={600} height={600} />
    <Still id="TrophyStill" component={TrophyArt} defaultProps={{ emblem: 'cup' as const, shadow: true }} width={480} height={480} />
  </>
);
