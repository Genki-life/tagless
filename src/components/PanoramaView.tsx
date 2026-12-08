import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ChatThread, FeedCard, HistoryDiveCard, UserProfile } from '../types';
import { StickerArt } from './StickerArt';
import { BellCurveSvg } from './BellCurveSvg';

interface PanoramaViewProps {
  cards: FeedCard[];
  threads: ChatThread[];
  historyDives: HistoryDiveCard[];
  user: UserProfile;
  onJumpToScreen: (target: 'explore' | 'scorecard' | 'dm' | 'profile') => void;
}

export const PanoramaView: React.FC<PanoramaViewProps> = ({
  cards,
  threads,
  historyDives,
  user,
  onJumpToScreen,
}) => {
  const diveCard = cards[0];
  const receiptCard = cards.find((c) => c.type === 'receipt') || cards[0];
  const dmThread = threads.find((t) => t.id === 'dm-xiaoman') || threads[0];

  return (
    <div className="flex-1 overflow-auto px-6 py-4 flex items-center justify-center">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-[1380px] w-full">
        {/* Screen 01: Full-Screen Aurora + Translucent Patch Card + Dual Standalone Buttons */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-[#111318]">01 · 满屏贴片划卡流</span>
            <button
              onClick={() => onJumpToScreen('explore')}
              className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div
            style={{
              background:
                'radial-gradient(ellipse 90% 50% at 30% 10%, #6C3CE9 0%, #2D1674 62%)',
            }}
            className="rounded-[34px] shadow-[0_14px_36px_rgba(17,19,24,0.14)] h-[560px] flex flex-col justify-between overflow-hidden text-white"
          >
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div className="flex items-center gap-4 text-[12px] font-semibold">
                <span className="text-white border-b-2 border-white pb-0.5">推荐</span>
                <span className="text-white/55">心愿单</span>
                <span className="text-white/55">选哪个</span>
              </div>

              <div className="flex items-center justify-between pt-2 pb-2">
                <span className="text-[16px] font-semibold truncate">{diveCard.title}</span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-white/75">@{diveCard.author}</span>
              </div>

              {/* Translucent Patch Card */}
              <div className="flex-1 rounded-[20px] bg-white/10 backdrop-blur-md border border-white/12 p-4 flex flex-col items-center justify-between">
                <div className="flex-1 flex items-center justify-center">
                  <StickerArt card={diveCard} compact />
                </div>
                <div className="w-full h-9 rounded-[12px] bg-[#FFD21E] text-[#111318] text-[12px] font-semibold flex items-center justify-center">
                  开始挑战
                </div>
              </div>

              {/* Two standalone buttons below patch */}
              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <div className="h-9 rounded-[11px] bg-white/12 text-white/90 text-[12px] font-medium flex items-center justify-center">
                  跳过本题
                </div>
                <div className="h-9 rounded-[11px] bg-white text-[#111318] text-[12px] font-semibold flex items-center justify-center">
                  查看玩法
                </div>
              </div>
              <div className="flex items-center gap-2 pt-3">
                <div className="flex-1 h-9 rounded-full bg-white/14 backdrop-blur-md border border-white/18 flex items-center justify-around text-[11px] font-medium">
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[#111318]">探索</span>
                  <span className="text-white/70">消息</span>
                  <span className="text-white/70">我的</span>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#F59E3F] text-[#111318] font-bold flex items-center justify-center">
                  +
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Screen 02: Spoiler-Free Scorecard & Receipt */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-[#111318]">02 · 零剧透战绩 & 小票</span>
            <button
              onClick={() => onJumpToScreen('scorecard')}
              className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-white rounded-[34px] p-4 shadow-[0_14px_36px_rgba(17,19,24,0.08)] border border-black/5 h-[560px] flex flex-col gap-3 overflow-hidden">
            <div className="rounded-[24px] bg-[#EBF0FC] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">Top 2.8%</span>
                <span className="text-[11px] text-[#111318]/65">深海宝藏</span>
              </div>
              <div className="text-[20px] font-semibold text-[#111318] tabular-nums">3,420m · 午夜海沟</div>
              <BellCurveSvg percentileNum={97.2} depthMeters={3420} percentileText="Top 2.8%" compact />
            </div>
            <div className="flex-1 rounded-[24px] bg-[#FCEFE4] p-3 flex items-center justify-center overflow-hidden">
              <StickerArt card={receiptCard} compact />
            </div>
          </div>
        </div>

        {/* Screen 03: 1v1 Social DM */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-[#111318]">03 · 同频 1v1 单聊室</span>
            <button
              onClick={() => onJumpToScreen('dm')}
              className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-white rounded-[34px] p-4 shadow-[0_14px_36px_rgba(17,19,24,0.08)] border border-black/5 h-[560px] flex flex-col justify-between overflow-hidden">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[15px] font-semibold text-[#111318]">{dmThread.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-[#EBF0FC] text-[10px] font-semibold text-[#111318]">
                  96% 同频
                </span>
              </div>
              <div className="rounded-[18px] bg-[#EBF0FC] p-3 text-[12px] text-[#111318]/80 leading-relaxed">
                <div className="font-semibold text-[#111318] text-[11px] mb-0.5">AI 同频上下文</div>
                {dmThread.aiContext}
              </div>
              <div className="bg-[#F4F5F8] rounded-[18px] p-3 text-[12px] text-[#111318] leading-relaxed max-w-[85%]">
                {dmThread.messages[0]?.text}
              </div>
              <div className="bg-[#111318] text-white rounded-[18px] p-3 text-[12px] ml-auto max-w-[80%]">
                甩个商品给你帮我拔拔草！
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex gap-1.5">
                <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px]">甩商品求拔草</span>
                <span className="px-2.5 py-1 rounded-full bg-[#F4F5F8] text-[#111318] text-[11px]">结为消费搭子</span>
              </div>
              <div className="h-9 rounded-full bg-[#F4F5F8] px-3.5 flex items-center text-[12px] text-[#8E94A4]">
                说点什么…
              </div>
            </div>
          </div>
        </div>

        {/* Screen 04: Profile & Fixed-Ratio Gallery */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-[#111318]">04 · 买手档案 & 画廊</span>
            <button
              onClick={() => onJumpToScreen('profile')}
              className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-white rounded-[34px] p-4 shadow-[0_14px_36px_rgba(17,19,24,0.08)] border border-black/5 h-[560px] flex flex-col justify-between overflow-hidden">
            <div className="space-y-3">
              <div className="rounded-[22px] bg-[#EBF0FC] p-3.5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#111318] text-white flex items-center justify-center text-[14px] font-semibold">
                    {user.avatarChar}
                  </div>
                  <div>
                    <div className="text-[14px] font-semibold text-[#111318]">{user.name}</div>
                    <div className="text-[11px] text-[#111318]/65">{user.rankTitle} · 3,420m</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {user.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-full bg-white text-[10px] font-medium text-[#111318]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[16px] bg-[#F6F7FB] p-3">
                  <div className="text-[10px] text-[#646A78]">清醒值</div>
                  <div className="text-[18px] font-semibold text-[#111318] tabular-nums">{user.clarityPoints}</div>
                </div>
                <div className="rounded-[16px] bg-[#F6F7FB] p-3">
                  <div className="text-[10px] text-[#646A78]">帮人省钱账本</div>
                  <div className="text-[18px] font-semibold text-[#111318] tabular-nums">
                    ¥{user.helpedSavedAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {historyDives.slice(0, 2).map((d) => (
                  <div
                    key={d.id}
                    style={{ backgroundColor: d.surfaceColor }}
                    className="h-[132px] rounded-[20px] p-3 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-medium">{d.dateLabel}</span>
                      <span className="w-7 h-7 rounded-full border border-[#111318] flex items-center justify-center text-[9px] font-semibold tabular-nums">
                        {Math.round(d.percentileNum)}%
                      </span>
                    </div>
                    <div>
                      <div className="text-[16px] font-semibold text-[#111318] tabular-nums">
                        {d.depthMeters.toLocaleString()}m
                      </div>
                      <div className="text-[10px] text-[#111318]/65">{d.category}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center text-[11px] text-[#9AA0AE]">40% 答题眼光 + 60% 社区采纳</div>
          </div>
        </div>
      </div>
    </div>
  );
};
