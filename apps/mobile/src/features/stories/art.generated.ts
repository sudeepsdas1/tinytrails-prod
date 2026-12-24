// Written by tools/story-videos/scripts/render-stories.mjs. Do not edit.
// DATA {"rhyme-twinkle":{"scenes":["scene_1.webp","scene_2.webp","scene_3.webp","scene_4.webp","scene_5.webp","scene_6.webp"],"cover":"cover.webp","choices":{"sky":"choice_sky.webp","tree":"choice_tree.webp"}},"story-lion-mouse":{"scenes":["scene_1.webp","scene_2.webp","scene_3.webp","scene_4.webp","scene_5.webp","scene_6.webp","scene_7.webp"],"cover":"cover.webp","choices":{"mouse":"choice_mouse.webp","elephant":"choice_elephant.webp"}},"rhyme-sugar-secret":{"scenes":["scene_1.webp","scene_2.webp","scene_3.webp","scene_4.webp","scene_5.webp"],"cover":"cover.webp","choices":{"told the truth":"choice_told_the_truth.webp","hid":"choice_hid.webp"}}}
/** A bundled picture (the number Metro gives a required asset). */
type Asset = number;

export interface StoryArt {
  cover: Asset;
  scenes: Asset[];
  choices: Record<string, Asset>;
}

/** The bundled pictures of each story that can play offline. */
export const STORY_ART: Record<string, StoryArt> = {
  "rhyme-sugar-secret": {
    cover: require('../../../assets/stories/rhyme-sugar-secret/cover.webp'),
    scenes: [
      require('../../../assets/stories/rhyme-sugar-secret/scene_1.webp'),
      require('../../../assets/stories/rhyme-sugar-secret/scene_2.webp'),
      require('../../../assets/stories/rhyme-sugar-secret/scene_3.webp'),
      require('../../../assets/stories/rhyme-sugar-secret/scene_4.webp'),
      require('../../../assets/stories/rhyme-sugar-secret/scene_5.webp'),
    ],
    choices: {
      "told the truth": require('../../../assets/stories/rhyme-sugar-secret/choice_told_the_truth.webp'),
      "hid": require('../../../assets/stories/rhyme-sugar-secret/choice_hid.webp'),
    },
  },
  "rhyme-twinkle": {
    cover: require('../../../assets/stories/rhyme-twinkle/cover.webp'),
    scenes: [
      require('../../../assets/stories/rhyme-twinkle/scene_1.webp'),
      require('../../../assets/stories/rhyme-twinkle/scene_2.webp'),
      require('../../../assets/stories/rhyme-twinkle/scene_3.webp'),
      require('../../../assets/stories/rhyme-twinkle/scene_4.webp'),
      require('../../../assets/stories/rhyme-twinkle/scene_5.webp'),
      require('../../../assets/stories/rhyme-twinkle/scene_6.webp'),
    ],
    choices: {
      "sky": require('../../../assets/stories/rhyme-twinkle/choice_sky.webp'),
      "tree": require('../../../assets/stories/rhyme-twinkle/choice_tree.webp'),
    },
  },
  "story-lion-mouse": {
    cover: require('../../../assets/stories/story-lion-mouse/cover.webp'),
    scenes: [
      require('../../../assets/stories/story-lion-mouse/scene_1.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_2.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_3.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_4.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_5.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_6.webp'),
      require('../../../assets/stories/story-lion-mouse/scene_7.webp'),
    ],
    choices: {
      "mouse": require('../../../assets/stories/story-lion-mouse/choice_mouse.webp'),
      "elephant": require('../../../assets/stories/story-lion-mouse/choice_elephant.webp'),
    },
  },
};
