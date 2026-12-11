export const PUBLISH_THEMES = [
  {
    id: 'indigo', name: '靛蓝',
    skyMid: '#EAEBFA', skyEdge: '#CFD0F3', wave: '#9B9EE6',
    botLight: '#6C71D8', base: '#5257D4', botDark: '#2F35D3', ink: '#262978',
  },
  {
    id: 'rhubarb', name: '莓粉',
    skyMid: '#FCEBF0', skyEdge: '#F7D0DD', wave: '#EE9EB8',
    botLight: '#E57498', base: '#E25884', botDark: '#E3346B', ink: '#781B3D',
  },
  {
    id: 'fresh', name: '清新绿',
    skyMid: '#E9F4EF', skyEdge: '#CDE5D9', wave: '#97C8B1',
    botLight: '#5BAF88', base: '#4BA179', botDark: '#3B8E67', ink: '#1C513A',
  },
  {
    id: 'amber', name: '琥珀',
    skyMid: '#FBF2E5', skyEdge: '#F6E1C2', wave: '#ECC081',
    botLight: '#E0A043', base: '#DE9326', botDark: '#C88018', ink: '#603908',
  },
  {
    id: 'coral', name: '珊瑚',
    skyMid: '#FCEFEC', skyEdge: '#F9DBD3', wave: '#F2B4A5',
    botLight: '#EA947F', base: '#E87D63', botDark: '#E9603F', ink: '#752C1B',
  },
  {
    id: 'cerulean', name: '蔚蓝',
    skyMid: '#E8F1FB', skyEdge: '#C9DFF6', wave: '#90BCED',
    botLight: '#5B9CE2', base: '#3F8CE0', botDark: '#1D79DF', ink: '#184A81',
  },
  {
    id: 'olive', name: '橄榄',
    skyMid: '#EFF3E9', skyEdge: '#DAE3CB', wave: '#B2C594',
    botLight: '#8AAD54', base: '#7A9B47', botDark: '#688737', ink: '#35491A',
  },
  {
    id: 'iris', name: '鸢尾紫',
    skyMid: '#F0ECFC', skyEdge: '#DDD3F8', wave: '#B8A4F0',
    botLight: '#997EE9', base: '#8462E6', botDark: '#693EE7', ink: '#442789',
  },
  {
    id: 'teal', name: '青绿',
    skyMid: '#E7F3F4', skyEdge: '#C6E3E6', wave: '#89C6CB',
    botLight: '#3DB0BB', base: '#339CA6', botDark: '#26868F', ink: '#144F55',
  },
  {
    id: 'terracotta', name: '陶土',
    skyMid: '#F8EDEA', skyEdge: '#EED6CF', wave: '#DDAA9B',
    botLight: '#CA816C', base: '#C46D53', botDark: '#BB5638', ink: '#683323',
  },
] as const;

const LEGACY_SURFACE_THEMES: Partial<Record<string, (typeof PUBLISH_THEMES)[number]['id']>> = {
  '#EBF0FC': 'cerulean',
  '#F2EEFA': 'iris',
  '#F6F4EF': 'amber',
  '#FCEFE4': 'amber',
  '#F6E8EB': 'rhubarb',
  '#F7E7DF': 'coral',
  '#F1E6D8': 'amber',
  '#F5EDD6': 'amber',
  '#EDF0DF': 'olive',
  '#ECE1DF': 'terracotta',
};

export function getPublishThemeForSurface(surfaceColor: string) {
  if (typeof surfaceColor !== 'string') return undefined;
  const surface = surfaceColor.toUpperCase();
  const legacyTheme = LEGACY_SURFACE_THEMES[surface];
  return PUBLISH_THEMES.find((theme) => theme.skyEdge === surface || theme.id === legacyTheme);
}
