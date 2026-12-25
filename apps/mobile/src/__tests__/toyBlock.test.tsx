import { render, screen } from '@testing-library/react-native';
import { Picture } from '@/features/level1/Picture';
import { BLOCK_ART, BLOCK_FACE, BLOCK_TONES } from '@/features/ui3d/blocks.generated';
import { blockTone, ToyBlock } from '@/features/ui3d/ToyBlock';

describe('toy blocks for letters and numbers', () => {
  it('has a picture for every colour and a front face inside the picture', () => {
    for (const tone of BLOCK_TONES) expect(BLOCK_ART[tone]).toBeTruthy();
    expect(BLOCK_FACE.left).toBeGreaterThan(0);
    expect(BLOCK_FACE.top).toBeGreaterThan(0);
    expect(BLOCK_FACE.left + BLOCK_FACE.width).toBeLessThan(1);
    expect(BLOCK_FACE.top + BLOCK_FACE.height).toBeLessThan(1);
  });

  it('keeps one colour per letter, the same for big and small', () => {
    expect(blockTone('A')).toBe(blockTone('a'));
    expect(blockTone('B')).toBe(blockTone('B'));
    const tones = new Set('ABCDE'.split('').map(blockTone));
    expect(tones.size).toBe(5);
  });

  it('draws a letter option as a block with the letter on it', async () => {
    await render(<Picture option={{ id: 'g', glyph: 'B' }} size={120} />);
    expect(screen.getByText('B')).toBeTruthy();
  });

  it('fits two-digit numbers on one line', async () => {
    await render(<ToyBlock glyph="20" size={96} />);
    const text = screen.getByText('20');
    expect(text.props.numberOfLines).toBe(1);
  });
});
