// path: app/components/customer/BlockList.tsx
"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ChevronDown, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import type { BlockType, SiteBlock } from "@/types/sites";
import { BLOCK_CATALOG, BLOCK_TYPES, getBlockString, blockSummary } from "@/lib/services/site-blocks";
import SortableRow from "@/app/components/customer/SortableRow";
import IconButton from "@/app/components/customer/IconButton";
import FieldInput from "@/app/components/customer/FieldInput";

interface BlockListProps {
  blocks: SiteBlock[];
  onAdd: (type: BlockType) => void;
  onChange: (blockId: string, key: string, value: string) => void;
  onRemove: (blockId: string) => void;
  onDuplicate: (blockId: string) => void;
  onToggleHidden: (blockId: string) => void;
  onReorder: (activeId: string, overId: string) => void;
}

export default function BlockList({
  blocks,
  onAdd,
  onChange,
  onRemove,
  onDuplicate,
  onToggleHidden,
  onReorder,
}: BlockListProps) {
  const [openBlockId, setOpenBlockId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onReorder(String(active.id), String(over.id));
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">Blocks</p>

      {blocks.length === 0 && <p className="text-xs text-gray-500">No blocks yet. Add one below.</p>}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {blocks.map((block) => {
              const definition = BLOCK_CATALOG[block.type];
              const isOpen = openBlockId === block.id;

              return (
                <SortableRow key={block.id} id={block.id} className="bg-[#252525] border border-gray-700 rounded-xl">
                  {(handle) => (
                    <>
                      <div className="flex items-center gap-1 p-2">
                        {handle}
                        <button
                          type="button"
                          onClick={() => setOpenBlockId(isOpen ? null : block.id)}
                          className="flex-1 min-w-0 text-left px-1"
                        >
                          <span className={`text-sm font-semibold ${block.hidden ? "text-gray-500" : ""}`}>
                            {definition.label}
                            {block.hidden ? " (hidden)" : ""}
                          </span>
                          <span className="block text-xs text-gray-500 truncate">{blockSummary(block)}</span>
                        </button>
                        <IconButton
                          label={block.hidden ? "Show block" : "Hide block"}
                          onClick={() => onToggleHidden(block.id)}
                        >
                          {block.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                        </IconButton>
                        <IconButton label="Duplicate block" onClick={() => onDuplicate(block.id)}>
                          <Copy size={15} />
                        </IconButton>
                        <IconButton label="Delete block" danger onClick={() => onRemove(block.id)}>
                          <Trash2 size={15} />
                        </IconButton>
                        <IconButton label={isOpen ? "Collapse" : "Expand"} onClick={() => setOpenBlockId(isOpen ? null : block.id)}>
                          <ChevronDown size={15} className={isOpen ? "rotate-180 transition-transform" : "transition-transform"} />
                        </IconButton>
                      </div>

                      {isOpen && (
                        <div className="px-3 pb-3 pt-1 space-y-3 border-t border-gray-700">
                          {definition.fields.map((field) => (
                            <FieldInput
                              key={field.key}
                              field={field}
                              value={getBlockString(block, field.key)}
                              onChange={(value) => onChange(block.id, field.key, value)}
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </SortableRow>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex flex-wrap gap-2 pt-1">
        {BLOCK_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onAdd(type)}
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm"
          >
            <Plus size={14} />
            {BLOCK_CATALOG[type].label}
          </button>
        ))}
      </div>
    </div>
  );
}