import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

interface DraggableListProps<T> {
  data: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => ReactNode;
  /** Déplace l'item de `from` vers `to` (indices 0-basés dans `data`). */
  onReorder: (from: number, to: number) => void;
  /**
   * Hauteur approximative d'une ligne, en points. Sert à convertir la
   * distance glissée en nombre de positions. Une estimation suffit : les
   * listes d'un créneau sont courtes et la liste est re-render après commit.
   */
  rowHeight?: number;
  /** Espace vertical entre les lignes, en points. */
  gap?: number;
}

/**
 * Liste réordonnable par glisser-déposer, sans dépendance externe
 * (react-native-gesture-handler + reanimated, déjà présents).
 *
 * Interaction : appui long (~200 ms) pour « saisir » une ligne, puis glissé
 * vertical. Seule la ligne saisie bouge pendant le geste ; le nouvel ordre
 * est appliqué au relâchement. Un contrôle clavier/boutons ▲▼ reste exposé
 * par l'écran pour l'accessibilité et la précision.
 */
export function DraggableList<T>({
  data,
  keyExtractor,
  renderItem,
  onReorder,
  rowHeight = 52,
  gap = 8,
}: DraggableListProps<T>) {
  return (
    <View style={{ rowGap: gap }}>
      {data.map((item, index) => (
        <DraggableRow
          key={keyExtractor(item)}
          index={index}
          count={data.length}
          rowHeight={rowHeight}
          onReorder={onReorder}>
          {renderItem(item, index)}
        </DraggableRow>
      ))}
    </View>
  );
}

function DraggableRow({
  index,
  count,
  rowHeight,
  onReorder,
  children,
}: {
  index: number;
  count: number;
  rowHeight: number;
  onReorder: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const translateY = useSharedValue(0);
  const dragging = useSharedValue(false);

  const pan = Gesture.Pan()
    .activateAfterLongPress(200)
    .onStart(() => {
      dragging.value = true;
    })
    .onUpdate((event) => {
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      const delta = Math.round(event.translationY / rowHeight);
      let target = index + delta;
      if (target < 0) target = 0;
      if (target > count - 1) target = count - 1;
      if (target !== index) {
        scheduleOnRN(onReorder, index, target);
      }
      translateY.value = withTiming(0, { duration: 150 });
      dragging.value = false;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    zIndex: dragging.value ? 10 : 0,
    opacity: dragging.value ? 0.92 : 1,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.row, animatedStyle]}>{children}</Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: 'transparent' },
});
