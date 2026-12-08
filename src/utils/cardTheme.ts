import { FeedCard } from '../types';

export interface CardWaveTheme {
  skyFrom: string;
  skyTo: string;
  waveBack: string;
  waveMid: string;
  waveFront: string;
  watermark: string;
  watermarkColor: string;
  pillText: string;
}

export function getCardWaveTheme(card: FeedCard): CardWaveTheme {
  if (card.skyFrom && card.skyTo && card.waveBack && card.waveMid && card.waveFront) {
    return {
      skyFrom: card.skyFrom,
      skyTo: card.skyTo,
      waveBack: card.waveBack,
      waveMid: card.waveMid,
      waveFront: card.waveFront,
      watermark: card.watermark || 'CHOICE',
      watermarkColor: card.waveFront,
      pillText: card.waveFront,
    };
  }

  switch (card.type) {
    case 'dive':
      return {
        skyFrom: '#F1F2FE',
        skyTo: '#E3E6FC',
        waveBack: '#A1A5EC',
        waveMid: '#767BE3',
        waveFront: '#5459D6',
        watermark: 'DIVE',
        watermarkColor: '#5459D6',
        pillText: '#5459D6',
      };
    case 'wish':
      return {
        skyFrom: '#FDF1F5',
        skyTo: '#FBE2EB',
        waveBack: '#F5A4BC',
        waveMid: '#EE7EA0',
        waveFront: '#E75C86',
        watermark: 'AUDIO',
        watermarkColor: '#E75C86',
        pillText: '#E75C86',
      };
    case 'pk':
      return {
        skyFrom: '#EEF9F3',
        skyTo: '#DCF3E6',
        waveBack: '#98D4B6',
        waveMid: '#6EBC95',
        waveFront: '#4CA079',
        watermark: 'FILM',
        watermarkColor: '#4CA079',
        pillText: '#4CA079',
      };
    case 'receipt':
      return {
        skyFrom: '#FEF8E8',
        skyTo: '#FCEEC8',
        waveBack: '#F7D27B',
        waveMid: '#F0B94E',
        waveFront: '#EAAB35',
        watermark: 'BILL',
        watermarkColor: '#D9941C',
        pillText: '#C48414',
      };
    case 'party':
    default:
      return {
        skyFrom: '#F5F0FD',
        skyTo: '#E9DDFB',
        waveBack: '#B598FF',
        waveMid: '#9670FF',
        waveFront: '#7C4DFF',
        watermark: 'PARTY',
        watermarkColor: '#7C4DFF',
        pillText: '#7C4DFF',
      };
  }
}
