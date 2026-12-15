import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Chip, Text, TextField } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { birthYearOptions, checkAge, describeAge, MONTH_NAMES } from './age';
import { BuddyPicker } from './BuddyPicker';
import type { Buddy } from './store';
import { validateChildName } from './validation';

export interface ChildValues {
  name: string;
  month: number | null;
  year: number | null;
  buddy: Buddy;
}

/** Whether the values are complete and acceptable (name valid and age 18 to 59 months). */
export function isChildValid(v: ChildValues): boolean {
  return validateChildName(v.name) === null && checkAge(v.month, v.year).status === 'ok';
}

export function ChildForm({
  values,
  onChange,
}: {
  values: ChildValues;
  onChange: (patch: Partial<ChildValues>) => void;
}) {
  const [touched, setTouched] = useState(false);
  const nameError = touched ? validateChildName(values.name) : null;
  const age = checkAge(values.month, values.year);
  const years = birthYearOptions();

  return (
    <View style={styles.gap}>
      <TextField
        label="First name or nickname"
        value={values.name}
        onChangeText={(name) => onChange({ name })}
        onBlur={() => setTouched(true)}
        error={nameError}
        maxLength={30}
        placeholder="e.g. Maya"
        autoCapitalize="words"
        autoCorrect={false}
        hint="Please do not use a full name."
      />
      <View style={styles.gap}>
        <Text variant="caption" color="#77717A">
          Birth month
        </Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          {MONTH_NAMES.map((m, i) => (
            <Chip
              key={m}
              label={m}
              selected={values.month === i + 1}
              onPress={() => onChange({ month: i + 1 })}
            />
          ))}
        </View>
      </View>
      <View style={styles.gap}>
        <Text variant="caption" color="#77717A">
          Birth year
        </Text>
        <View style={styles.wrap} accessibilityRole="radiogroup">
          {years.map((y) => (
            <Chip
              key={y}
              label={String(y)}
              selected={values.year === y}
              onPress={() => onChange({ year: y })}
            />
          ))}
        </View>
      </View>
      {age.status === 'ok' ? (
        <Banner
          tone="info"
          message={`${describeAge(age.ageMonths)}. Level ${age.level} is a good fit.${age.note ? ` ${age.note}` : ''}`}
        />
      ) : null}
      {age.status === 'too_young' ? (
        <Banner message="Tiny Trails is made for children aged about 18 months to 4. Please come back when your little one is a bit older." />
      ) : null}
      {age.status === 'too_old' ? (
        <Banner message="Tiny Trails is made for children up to 4 years old. We do not have content for older children yet." />
      ) : null}
      <View style={styles.gap}>
        <Text variant="caption" color="#77717A">
          Pick a trail buddy
        </Text>
        <BuddyPicker value={values.buddy} onChange={(buddy) => onChange({ buddy })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
