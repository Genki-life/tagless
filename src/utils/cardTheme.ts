import { getPublishThemeForSurface } from '../data/publishThemes';
import { FeedCard } from '../types';

export interface CardWaveTheme {
  skyFrom: string;
  skyTo: string;
  skyRadial: string;
  waveBack: string;
  waveMid: string;
  waveFront: string;
  liquidGradient: string;
  watermark: string;
  watermarkSize: string;
  watermarkGradient: string;
  pillText: string;
  badgeTag: string;
  btnTintBg: string;
  btnBorder: string;
  btnText: string;
  btnActiveBg: string;
}

export function getCardWaveTheme(card: FeedCard): CardWaveTheme {
  switch (card.type) {
    case 'dive':
      return {
        skyFrom: '#F7F8FF',
        skyTo: '#D9DDFB',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #EEF0FF 46%, #D7DBFB 100%)',
        waveBack: '#969AEB',
        waveMid: '#7277E3',
        waveFront: '#5358D6',
        liquidGradient: 'linear-gradient(135deg, #656AE2 0%, #5257D4 55%, #464BC8 100%)',
        watermark: 'Living',
        watermarkSize: '98px',
        watermarkGradient: 'linear-gradient(180deg, rgba(83, 88, 214, 0.28) 0%, rgba(83, 88, 214, 0.04) 100%)',
        pillText: '#4B50C9',
        badgeTag: 'DAILY · DIVE',
        btnTintBg: '#F0F4FF',
        btnBorder: '#C7D6FE',
        btnText: '#2E4DA7',
        btnActiveBg: '#4B6BFB',
      };
    case 'wish':
      return {
        skyFrom: '#FFF9FB',
        skyTo: '#F8DCE6',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #FDF2F6 46%, #F7DAE4 100%)',
        waveBack: '#F09AB4',
        waveMid: '#EB7CA0',
        waveFront: '#E35B87',
        liquidGradient: 'linear-gradient(135deg, #ED7299 0%, #E25884 55%, #DA4979 100%)',
        watermark: 'Audio',
        watermarkSize: '100px',
        watermarkGradient: 'linear-gradient(180deg, rgba(229, 62, 112, 0.28) 0%, rgba(229, 62, 112, 0.04) 100%)',
        pillText: '#D24875',
        badgeTag: 'WISH · AUDIO',
        btnTintBg: '#FDF2F5',
        btnBorder: '#F7C6D4',
        btnText: '#B82E58',
        btnActiveBg: '#E53E70',
      };
    case 'pk':
      return {
        skyFrom: '#FAFEFC',
        skyTo: '#D4EDDF',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #ECF8F1 46%, #D3ECDE 100%)',
        waveBack: '#8AC9AA',
        waveMid: '#68B892',
        waveFront: '#4CA179',
        liquidGradient: 'linear-gradient(135deg, #5BB289 0%, #4BA179 55%, #3D916A 100%)',
        watermark: 'Optics',
        watermarkSize: '94px',
        watermarkGradient: 'linear-gradient(180deg, rgba(52, 168, 115, 0.28) 0%, rgba(52, 168, 115, 0.04) 100%)',
        pillText: '#3A8B64',
        badgeTag: 'FRESH · PK',
        btnTintBg: '#EFFAF5',
        btnBorder: '#BFE8D4',
        btnText: '#1E7A50',
        btnActiveBg: '#34A873',
      };
    case 'receipt':
      return {
        skyFrom: '#FFFEF9',
        skyTo: '#F9E6B5',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #FDF6E2 46%, #F8E4B0 100%)',
        waveBack: '#F3CA68',
        waveMid: '#EEB746',
        waveFront: '#E8A328',
        liquidGradient: 'linear-gradient(135deg, #F1B844 0%, #E8A328 55%, #DE951A 100%)',
        watermark: 'Bills',
        watermarkSize: '106px',
        watermarkGradient: 'linear-gradient(180deg, rgba(245, 158, 11, 0.28) 0%, rgba(245, 158, 11, 0.04) 100%)',
        pillText: '#C68212',
        badgeTag: 'HOT · BILL',
        btnTintBg: '#FFF8EB',
        btnBorder: '#FDE0A6',
        btnText: '#B56708',
        btnActiveBg: '#F59E0B',
      };
    case 'party':
    default:
      return {
        skyFrom: '#FCF9FF',
        skyTo: '#E3D6FB',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #F3EDFE 46%, #E0D2FA 100%)',
        waveBack: '#B296F7',
        waveMid: '#9472F5',
        waveFront: '#784DF0',
        liquidGradient: 'linear-gradient(135deg, #8A62F6 0%, #764AEB 55%, #6337DE 100%)',
        watermark: 'Party',
        watermarkSize: '100px',
        watermarkGradient: 'linear-gradient(180deg, rgba(120, 77, 240, 0.28) 0%, rgba(120, 77, 240, 0.04) 100%)',
        pillText: '#663BDD',
        badgeTag: 'LIVE · PARTY',
        btnTintBg: '#F4F0FF',
        btnBorder: '#D5C6FE',
        btnText: '#5B32D6',
        btnActiveBg: '#784DF0',
      };
  }
}

export function getPostCardWaveTheme(card: FeedCard) {
  const publishedColors = getPublishedCardColors(card);
  return { ...getCardWaveTheme(card), liquidText: '#FFFFFF', ...publishedColors, usesPublishedColor: publishedColors !== null };
}

function getPublishedCardColors(card: FeedCard) {
  if (!card.id.startsWith('user-card-')) return null;
  const preset = getPublishThemeForSurface(card.surfaceColor);
  if (!preset) return null;

  return {
    skyRadial: `radial-gradient(circle at 50% 36%, #FFFFFF 0%, ${preset.skyMid} 46%, ${preset.skyEdge} 100%) ${preset.skyEdge}`,
    waveBack: preset.wave,
    waveFront: preset.botDark,
    liquidGradient: `linear-gradient(135deg, ${preset.botLight} 0%, ${preset.base} 55%, ${preset.botDark} 100%)`,
    watermarkGradient: `linear-gradient(180deg, ${preset.botDark}3D 0%, ${preset.botDark}0A 100%)`,
    btnTintBg: preset.skyEdge,
    btnBorder: preset.wave,
    btnText: preset.ink,
    btnActiveBg: preset.botDark,
  };
}
