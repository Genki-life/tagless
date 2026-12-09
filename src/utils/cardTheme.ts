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
  watermarkGradient: string;
  pillText: string;
  badgeTag: string;
}

export function getCardWaveTheme(card: FeedCard): CardWaveTheme {
  switch (card.type) {
    case 'dive':
      // Butterfly-Pea Indigo (exact reference videoframe_6955)
      return {
        skyFrom: '#F7F8FF',
        skyTo: '#D9DDFB',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #EEF0FF 46%, #D7DBFB 100%)',
        waveBack: '#969AEB',
        waveMid: '#7277E3',
        waveFront: '#5358D6',
        liquidGradient: 'linear-gradient(135deg, #656AE2 0%, #5257D4 55%, #464BC8 100%)',
        watermark: 'Indigo',
        watermarkGradient: 'linear-gradient(180deg, rgba(83, 88, 214, 0.24) 0%, rgba(83, 88, 214, 0.05) 100%)',
        pillText: '#4B50C9',
        badgeTag: 'DAILY · DIVE',
      };
    case 'wish':
      // Rhubarb Berry Rose (exact reference videoframe_2744)
      return {
        skyFrom: '#FFF9FB',
        skyTo: '#F8DCE6',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #FDF2F6 46%, #F7DAE4 100%)',
        waveBack: '#F09AB4',
        waveMid: '#EB7CA0',
        waveFront: '#E35B87',
        liquidGradient: 'linear-gradient(135deg, #ED7299 0%, #E25884 55%, #DA4979 100%)',
        watermark: 'Rhubarb',
        watermarkGradient: 'linear-gradient(180deg, rgba(227, 91, 135, 0.23) 0%, rgba(227, 91, 135, 0.05) 100%)',
        pillText: '#D24875',
        badgeTag: 'WISH · AUDIO',
      };
    case 'pk':
      // Cucumber Mint Fresh (exact reference videoframe_8172)
      return {
        skyFrom: '#FAFEFC',
        skyTo: '#D4EDDF',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #ECF8F1 46%, #D3ECDE 100%)',
        waveBack: '#8AC9AA',
        waveMid: '#68B892',
        waveFront: '#4CA179',
        liquidGradient: 'linear-gradient(135deg, #5BB289 0%, #4BA179 55%, #3D916A 100%)',
        watermark: 'Fresh',
        watermarkGradient: 'linear-gradient(180deg, rgba(76, 161, 121, 0.24) 0%, rgba(76, 161, 121, 0.05) 100%)',
        pillText: '#3A8B64',
        badgeTag: 'FRESH · PK',
      };
    case 'receipt':
      // Passionfruit Mango Gold (exact reference videoframe_4811)
      return {
        skyFrom: '#FFFEF9',
        skyTo: '#F9E6B5',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #FDF6E2 46%, #F8E4B0 100%)',
        waveBack: '#F3CA68',
        waveMid: '#EEB746',
        waveFront: '#E8A328',
        liquidGradient: 'linear-gradient(135deg, #F1B844 0%, #E8A328 55%, #DE951A 100%)',
        watermark: 'Passion',
        watermarkGradient: 'linear-gradient(180deg, rgba(224, 152, 28, 0.24) 0%, rgba(224, 152, 28, 0.05) 100%)',
        pillText: '#C68212',
        badgeTag: 'HOT · BILL',
      };
    case 'party':
    default:
      // Floral Violet
      return {
        skyFrom: '#FCF9FF',
        skyTo: '#E3D6FB',
        skyRadial: 'radial-gradient(circle at 50% 36%, #FFFFFF 0%, #F3EDFE 46%, #E0D2FA 100%)',
        waveBack: '#B296F7',
        waveMid: '#9472F5',
        waveFront: '#784DF0',
        liquidGradient: 'linear-gradient(135deg, #8A62F6 0%, #764AEB 55%, #6337DE 100%)',
        watermark: 'Party',
        watermarkGradient: 'linear-gradient(180deg, rgba(120, 77, 240, 0.23) 0%, rgba(120, 77, 240, 0.05) 100%)',
        pillText: '#663BDD',
        badgeTag: 'LIVE · PARTY',
      };
  }
}
