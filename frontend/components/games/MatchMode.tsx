"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/utils/farcaster";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Word {
  word: string;
  translation: string;
}

interface MatchModeProps {
  words: Word[];
  onComplete: (score: number) => void;
}

interface SortableItemProps {
  id: string;
  value: string;
  isLeft: boolean;
}

function SortableItem({ id, value, isLeft }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`brutal-card p-4 cursor-grab active:cursor-grabbing ${
        isLeft ? "bg-accent-yellow" : "bg-accent-blue"
      }`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="font-bold text-center">{value}</div>
    </motion.div>
  );
}

export function MatchMode({ words, onComplete }: MatchModeProps) {
  const [leftItems, setLeftItems] = useState<string[]>([]);
  const [rightItems, setRightItems] = useState<string[]>([]);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    // Shuffle words and translations
    const shuffledWords = [...words].sort(() => Math.random() - 0.5);
    const shuffledTranslations = [...words]
      .map((w) => w.translation)
      .sort(() => Math.random() - 0.5);

    setLeftItems(shuffledWords.map((w) => w.word));
    setRightItems(shuffledTranslations);
  }, [words]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if it's a match
    const word = words.find((w) => w.word === activeId);
    if (word && word.translation === overId) {
      // Trigger success haptic
      await triggerHaptic('success');
      
      setMatches((prev) => ({ ...prev, [activeId]: overId }));
      setScore((prev) => prev + 1);
      
      // Remove matched items
      setLeftItems((prev) => prev.filter((item) => item !== activeId));
      setRightItems((prev) => prev.filter((item) => item !== overId));

      // Check if all matched
      if (score + 1 === words.length) {
        // Trigger heavy haptic for completion
        await triggerHaptic('heavy');
        setTimeout(() => {
          onComplete(score + 1);
        }, 500);
      }
    } else {
      // Trigger error haptic for wrong match
      await triggerHaptic('error');
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <Card className="p-6 sm:p-8 bg-paper">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mb-2">Match the Words</h2>
          <p className="text-sm text-foreground/70">
            Drag words to their translations. Score: {score}/{words.length}
          </p>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-bold mb-4 text-center">Words</h3>
              <SortableContext
                items={leftItems}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  <AnimatePresence>
                    {leftItems.map((item) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <SortableItem id={item} value={item} isLeft={true} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </SortableContext>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 text-center">Translations</h3>
              <SortableContext
                items={rightItems}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  <AnimatePresence>
                    {rightItems.map((item) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <SortableItem id={item} value={item} isLeft={false} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </SortableContext>
            </div>
          </div>
        </DndContext>

        {score === words.length && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="text-4xl mb-4">🎉</div>
            <p className="text-xl font-bold mb-4">Perfect Match!</p>
          </motion.div>
        )}
      </Card>
    </div>
  );
}

