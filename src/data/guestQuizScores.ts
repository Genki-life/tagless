import { getAuditPeers, getAuditRank, type AuditSessionResult } from './dailyAuditData';

export interface GuestQuizScore {
  id: string;
  name: string;
  title: string;
  points: number;
  rankTitle: string;
}

// Historical demo results belong to individual participants, independent of the viewer's receipt.
const pastIssues = [
  { issue: 41, scores: [['林小满', 358], ['冷面阿哲', 426], ['可乐加冰', 336], ['周屿', 315]] },
  { issue: 40, scores: [['冷面阿哲', 392], ['林溪', 377], ['林小满', 328], ['陈默', 292]] },
] as const;

const pastScores = pastIssues.flatMap(({ issue, scores }) => scores.map(([name, points]) => ({
  id: `audit-${issue}`, name, points, title: `验货 #${issue}`, rankTitle: getAuditRank(points).rankTitle,
})));

export function guestQuizScores(name: string, session: AuditSessionResult | null, partyScores: GuestQuizScore[]) {
  const peer = session && getAuditPeers(session).find(item => item.name === name);
  const current = session && peer ? [{
    id: `audit-${session.issueNo}`, name, title: `验货 #${session.issueNo}`, points: peer.score, rankTitle: peer.rankTitle,
  }] : [];
  return [
    ...partyScores.filter(score => score.name === name),
    ...current,
    ...pastScores.filter(score => score.name === name && score.id !== current[0]?.id),
  ];
}
