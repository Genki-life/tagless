import React, { useEffect, useState } from 'react';
import { X, Copy, Flame, Send, RotateCcw } from 'lucide-react';
import { BOMB_THEMES } from '../data/seedData';

interface BombPartyModalProps {
  onClose: () => void;
  onToast: (msg: string) => void;
}

interface RelayEntry {
  player: string;
  word: string;
  isMe?: boolean;
}

const AI_PLAYERS = ['林小满', '陈默', '鹿屿'];

export const BombPartyModal: React.FC<BombPartyModalProps> = ({ onClose, onToast }) => {
  const [roomCode, setRoomCode] = useState('SAVE');
  const [themeIdx, setThemeIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [exploded, setExploded] = useState<string | null>(null);
  const [timer, setTimer] = useState(30);
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<RelayEntry[]>([]);

  const theme = BOMB_THEMES[themeIdx];

  useEffect(() => {
    if (!started || exploded) return;
    const id = window.setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          setExploded('倒计时归零，剁手炸弹引爆！');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, exploded]);

  const startGame = () => {
    setStarted(true);
    setExploded(null);
    setTimer(30);
    setEntries([{ player: AI_PLAYERS[0], word: theme.aiAnswers[0] }]);
  };

  const handleSubmitWord = () => {
    const word = input.trim();
    if (!word || exploded) return;
    const duplicate = entries.some((e) => e.word.toLowerCase() === word.toLowerCase());
    if (duplicate) {
      setExploded(`与前面撞词「${word}」，炸弹引爆！`);
      setInput('');
      return;
    }

    const updated: RelayEntry[] = [...entries, { player: '我', word, isMe: true }];
    setInput('');
    setTimer(30);

    // Next AI roommate answers
    const unused = theme.aiAnswers.filter((a) => !updated.some((e) => e.word === a));
    if (unused.length === 0) {
      setEntries(updated);
      setExploded('全场避坑词已掏空，你成功通关！');
      return;
    }
    const aiPlayer = AI_PLAYERS[updated.length % AI_PLAYERS.length];
    const aiWord = unused[0];
    setEntries([...updated, { player: aiPlayer, word: aiWord }]);
  };

  const handleCopyList = () => {
    const listText = `潜流拔草炸弹房 [${roomCode}] · 《${theme.title}》避坑清单：\n${entries
      .map((e, i) => `${i + 1}. ${e.word}（${e.player}）`)
      .join('\n')}`;
    navigator.clipboard?.writeText(listText).catch(() => {});
    onToast('已复制《本群消费红黑榜清单》');
  };

  const randomCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
    setRoomCode(code);
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#111318]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full bg-white rounded-[30px] p-5 shadow-2xl max-h-[90%] overflow-y-auto no-scrollbar space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[16px] font-semibold text-[#111318]">群聊拔草炸弹房</div>
            <div className="text-[11px] text-[#646A78]">4 位房号 · 30 秒接龙防撞词</div>
          </div>
          <button
            onClick={onClose}
            aria-label="关闭炸弹房"
            className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318]"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Room Code Bar */}
        <div className="rounded-[20px] bg-[#111318] text-white p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-white/60">当前房号（已配 3 位 AI 牌友）</div>
            <div className="text-[24px] font-bold tracking-[0.22em] tabular-nums mt-0.5">{roomCode}</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={randomCode}
              className="px-3 py-1.5 rounded-full bg-white/15 text-[11px] font-medium"
            >
              换房号
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`来潜流拔草炸弹房 [${roomCode}] 接龙！`).catch(() => {});
                onToast(`已复制房号 ${roomCode}`);
              }}
              className="px-3 py-1.5 rounded-full bg-[#F59E3F] text-[#111318] text-[11px] font-semibold"
            >
              复制邀请
            </button>
          </div>
        </div>

        {/* Theme Picker */}
        {!started ? (
          <div className="space-y-3">
            <div className="text-[12px] font-semibold text-[#111318]">选择本局消费主题</div>
            <div className="space-y-2">
              {BOMB_THEMES.map((t, i) => (
                <button
                  key={t.id}
                  onClick={() => setThemeIdx(i)}
                  className={`w-full text-left p-3.5 rounded-[18px] text-[13px] font-medium transition-colors ${
                    themeIdx === i ? 'bg-[#EBF0FC] text-[#111318] ring-1.5 ring-[#111318]' : 'bg-[#F4F5F8] text-[#646A78]'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>
            <button
              onClick={startGame}
              className="w-full h-12 rounded-full bg-[#111318] text-white text-[14px] font-medium"
            >
              开始 30 秒接龙
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-[#111318]">{theme.title}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FCEFE4] text-[#111318] font-semibold tabular-nums">
                {timer}s
              </span>
            </div>

            {/* Relay Words */}
            <div className="bg-[#F6F7FB] rounded-[20px] p-3 max-h-44 overflow-y-auto no-scrollbar space-y-1.5">
              {entries.map((e, i) => (
                <div key={`${e.word}-${i}`} className="flex items-center justify-between text-[13px] px-2 py-1">
                  <span className={e.isMe ? 'font-semibold text-[#111318]' : 'text-[#111318]/80'}>
                    {i + 1}. {e.word}
                  </span>
                  <span className="text-[11px] text-[#646A78]">{e.player}</span>
                </div>
              ))}
            </div>

            {exploded ? (
              <div className="rounded-[20px] bg-[#FCEFE4] p-4 space-y-3">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111318]">
                  <Flame className="w-4 h-4 text-[#F59E3F]" />
                  <span>{exploded}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleCopyList}
                    className="h-10 rounded-full bg-[#111318] text-white text-[12px] font-medium inline-flex items-center justify-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>复制红黑榜</span>
                  </button>
                  <button
                    onClick={startGame}
                    className="h-10 rounded-full bg-white text-[#111318] text-[12px] font-medium inline-flex items-center justify-center gap-1 border border-black/10"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>再来一局</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmitWord()}
                  placeholder="输入不重样的踩雷单品…"
                  className="flex-1 h-11 px-4 rounded-full bg-[#F4F5F8] text-[13px] focus:outline-none"
                />
                <button
                  onClick={handleSubmitWord}
                  aria-label="提交接龙词"
                  className="w-11 h-11 rounded-full bg-[#111318] text-white flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
