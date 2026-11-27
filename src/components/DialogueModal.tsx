import React, { useState } from 'react';
import { getDialogueTree } from '../data/gameData';
import { DialogueOption, FactionName } from '../types/game';
import { MessageSquare, X } from 'lucide-react';

const FACTION_TEXT_CLASSES: Record<FactionName, string> = {
  Воля: 'text-[#84a96c]',
  Долг: 'text-[#dc5656]',
  Одинак: 'text-[#d4a359]',
  'Чисте Небо': 'text-[#38bdf8]',
  Вчені: 'text-[#fb923c]',
  Військові: 'text-[#a3b18a]',
  Найманці: 'text-[#60a5fa]',
  Бандити: 'text-[#f59e0b]',
  Моноліт: 'text-[#22d3ee]',
};

interface DialogueModalProps {
  npcId: string;
  storyFlags: Record<string, boolean>;
  dogName: string;
  onAction: (action: NonNullable<DialogueOption['action']>) => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  npcId,
  storyFlags,
  dogName,
  onAction,
  onClose,
}) => {
  const [nodeId, setNodeId] = useState('root');
  const tree = getDialogueTree(npcId, storyFlags, dogName);
  const node = tree[nodeId] ?? tree.root;

  const factionColor = FACTION_TEXT_CLASSES[node.faction] ?? 'text-[#d4a359]';

  const handleOption = (opt: DialogueOption) => {
    if (opt.action) {
      onAction(opt.action);
      if (opt.action === 'close') {
        onClose();
        return;
      }
    }
    if (opt.nextNodeId) {
      setNodeId(opt.nextNodeId);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 sm:items-center">
      <div className="w-full max-w-2xl rounded-lg border border-white/15 bg-[#121614] p-5 shadow-2xl">
        <div className="flex items-start justify-between border-b border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#a3b18a]" />
              <h3 className="font-display text-xl font-bold text-[#eef2ea]">
                {node.speaker}
              </h3>
            </div>
            <div className="mt-0.5 text-xs text-[#8f998a]">
              <span>{node.role}</span>
              <span className="mx-1.5">·</span>
              <span className={`font-semibold ${factionColor}`}>
                Угруповання «{node.faction}»
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-[#9aa396] hover:bg-white/10 hover:text-white"
            aria-label="Закрити діалог"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#dfe5da] sm:text-base">
          {node.text}
        </p>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
          {node.options.map((opt, idx) => (
            <button
              key={`${node.id}_${idx}`}
              type="button"
              onClick={() => handleOption(opt)}
              className="flex w-full items-center gap-2.5 rounded-md border border-white/10 bg-[#1a201c] px-3.5 py-2.5 text-left text-sm text-[#e4eae0] transition-colors hover:border-[#84a96c] hover:bg-[#232b24]"
            >
              <span className="font-mono-tech text-xs text-[#a3b18a]">
                {idx + 1}.
              </span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
