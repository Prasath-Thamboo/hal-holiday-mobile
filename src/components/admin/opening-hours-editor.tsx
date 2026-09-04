import { Pressable, StyleSheet, Switch } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Input } from '@/components/ui/input';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/lib/i18n';
import { dayLabel } from '@/lib/opening-hours';
import type { OpeningHours, OpeningHoursException, TimeSlot, WeekDay } from '@/lib/types';
import { WEEK_DAYS } from '@/lib/types';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** "12:00-14:30, 19:00-22:30" → TimeSlot[] (silencieux sur entrées invalides). */
function parseSlots(text: string): TimeSlot[] {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [open, close] = part.split('-').map((s) => s.trim());
      return { open, close };
    })
    .filter((s) => TIME_RE.test(s.open) && TIME_RE.test(s.close));
}

function formatSlotsInput(slots: TimeSlot[] | undefined): string {
  if (!slots || slots.length === 0) return '';
  return slots.map((s) => `${s.open}-${s.close}`).join(', ');
}

interface Props {
  value: OpeningHours | null;
  onChange: (value: OpeningHours | null) => void;
}

export function OpeningHoursEditor({ value, onChange }: Props) {
  const theme = useTheme();
  const { t } = useI18n();
  const oh = value ?? {};
  const exceptions = oh.exceptions ?? [];

  function commit(next: OpeningHours) {
    const hasWeek = WEEK_DAYS.some((d) => (next[d]?.length ?? 0) > 0);
    const hasExceptions = (next.exceptions?.length ?? 0) > 0;
    onChange(hasWeek || hasExceptions ? next : null);
  }

  function setDay(day: WeekDay, slots: TimeSlot[]) {
    const next: OpeningHours = { ...oh };
    if (slots.length === 0) delete next[day];
    else next[day] = slots;
    commit(next);
  }

  function setExceptions(list: OpeningHoursException[]) {
    const next: OpeningHours = { ...oh };
    if (list.length === 0) delete next.exceptions;
    else next.exceptions = list;
    commit(next);
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="small" themeColor="textSecondary">
        {t('admin.oh_format')}
      </ThemedText>

      {WEEK_DAYS.map((day) => {
        const slots = oh[day] ?? [];
        const open = slots.length > 0;
        return (
          <ThemedView key={day} style={styles.row}>
            <ThemedView style={styles.rowHeader}>
              <ThemedText type="smallBold">{dayLabel(day)}</ThemedText>
              <Switch
                value={open}
                onValueChange={(v) =>
                  setDay(day, v ? [{ open: '09:00', close: '18:00' }] : [])
                }
                trackColor={{ true: theme.primary }}
                thumbColor={theme.onPrimary}
              />
            </ThemedView>
            {open ? (
              <Input
                defaultValue={formatSlotsInput(slots)}
                placeholder="09:00-18:00"
                autoCapitalize="none"
                onEndEditing={(e) => setDay(day, parseSlots(e.nativeEvent.text))}
              />
            ) : null}
          </ThemedView>
        );
      })}

      <ThemedView style={styles.exceptionsBlock}>
        <ThemedText type="smallBold">{t('admin.oh_exceptions')}</ThemedText>
        {exceptions.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">
            {t('admin.oh_no_exceptions')}
          </ThemedText>
        ) : null}

        {exceptions.map((exc, i) => {
          const patch = (p: Partial<OpeningHoursException>) =>
            setExceptions(exceptions.map((e, j) => (j === i ? { ...e, ...p } : e)));
          return (
            <ThemedView key={i} style={styles.row}>
              <ThemedView style={styles.rowHeader}>
                <Input
                  defaultValue={exc.date}
                  placeholder="2026-12-25"
                  autoCapitalize="none"
                  onEndEditing={(e) => {
                    const v = e.nativeEvent.text.trim();
                    if (DATE_RE.test(v)) patch({ date: v });
                  }}
                  style={styles.dateInput}
                />
                <ThemedView style={styles.closedToggle}>
                  <ThemedText type="small">{t('admin.oh_closed')}</ThemedText>
                  <Switch
                    value={exc.closed}
                    onValueChange={(v) =>
                      patch({ closed: v, slots: v ? undefined : (exc.slots ?? []) })
                    }
                    trackColor={{ true: theme.primary }}
                    thumbColor={theme.onPrimary}
                  />
                </ThemedView>
              </ThemedView>
              {!exc.closed ? (
                <Input
                  defaultValue={formatSlotsInput(exc.slots)}
                  placeholder="10:00-16:00"
                  autoCapitalize="none"
                  onEndEditing={(e) => patch({ slots: parseSlots(e.nativeEvent.text) })}
                />
              ) : null}
              <Pressable
                onPress={() => setExceptions(exceptions.filter((_, j) => j !== i))}
                hitSlop={8}>
                <ThemedText type="small" themeColor="destructive">
                  {t('admin.oh_remove_exception')}
                </ThemedText>
              </Pressable>
            </ThemedView>
          );
        })}

        <Pressable
          onPress={() =>
            setExceptions([
              ...exceptions,
              { date: new Date().toISOString().slice(0, 10), closed: true },
            ])
          }
          hitSlop={8}>
          <ThemedText type="small" themeColor="primary">
            {t('admin.oh_add_exception')}
          </ThemedText>
        </Pressable>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  row: {
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  exceptionsBlock: {
    gap: Spacing.two,
    marginTop: Spacing.two,
    backgroundColor: 'transparent',
  },
  dateInput: {
    flex: 1,
  },
  closedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
});
