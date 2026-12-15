import { Illustration } from '@tinytrails/art';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { ParentStrip } from './ParentStrip';

export function IntroStep({
  buddy,
  title,
  text,
  say,
  onNext,
}: {
  buddy: string;
  title: string;
  text: string;
  say: (t: string) => void;
  onNext: () => void;
}) {
  useEffect(() => say(text), [say, text]);
  return (
    <View style={styles.root}>
      <Illustration slug={`buddy_${buddy}`} size={220} />
      <Text variant="title" center accessibilityRole="header">
        {title}
      </Text>
      <ParentStrip text={text} />
      <Button label="Let's go!" onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { gap: spacing.xl, alignItems: 'stretch' } });
