import { GoodThemeDefinition } from './theme-definition';

const light = {canvas:'#f5f5f7',surface:'#ffffff',subtle:'#f9f9fb',text:'#24252d',muted:'#686975',border:'#e4e4e9'};
const dark = {canvas:'#0d1118',surface:'#181f2b',subtle:'#111720',text:'#e6edf7',muted:'#9cabc0',border:'#2c3545'};

export const GOOD_THEME_PRESETS: readonly GoodThemeDefinition[] = [
  {
    id:'carbon',name:'Carbon',description:'Kühles Anthrazit mit klaren, ruhigen Akzenten.',
    light:{...light,
      primary:{name:'Indigo',color:'#5955d8',ink:'#5955d8',soft:'#eeedf9',onColor:'#ffffff',hover:'#4844be'},
      secondary:{name:'Petrol',color:'#147d86',ink:'#126971',soft:'#e7f2f1',onColor:'#ffffff',deep:'#173f43'},
      tertiary:{name:'Kupfer',color:'#a55833',ink:'#a55833',soft:'#faeee6',onColor:'#ffffff'}},
    dark:{...dark,
      primary:{name:'Periwinkle',color:'#93a6ff',ink:'#93a6ff',soft:'#232f52',onColor:'#101725',hover:'#adbbff'},
      secondary:{name:'Jade',color:'#5fd0b4',ink:'#8bdec9',soft:'#183931',onColor:'#102b29',deep:'#102b29'},
      tertiary:{name:'Apricot',color:'#e2ad83',ink:'#f1c39f',soft:'#3b2e28',onColor:'#30231b'}},
  },
  {
    id:'nord',name:'Nord',description:'Klare Blautöne, eisige Flächen und frisches Cyan.',
    light:{...light,canvas:'#f2f6fa',subtle:'#f5f8fc',text:'#1c2d42',muted:'#53677f',border:'#dce4ef',
      primary:{name:'Kobalt',color:'#285fce',ink:'#285fce',soft:'#eaf0fc',onColor:'#ffffff',hover:'#204eac'},
      secondary:{name:'Ozean',color:'#087480',ink:'#086570',soft:'#e4f2f3',onColor:'#ffffff',deep:'#133942'},
      tertiary:{name:'Iris',color:'#7350bd',ink:'#6944b2',soft:'#f0eafa',onColor:'#ffffff'}},
    dark:{...dark,canvas:'#0a1422',surface:'#142338',subtle:'#0e1b2b',border:'#2b415b',text:'#e3efff',muted:'#9db4cf',
      primary:{name:'Eisblau',color:'#84b9ff',ink:'#a5ccff',soft:'#1b3555',onColor:'#10233c',hover:'#a0c9ff'},
      secondary:{name:'Cyan',color:'#66d6e0',ink:'#8ee3ea',soft:'#123d45',onColor:'#102d35',deep:'#102d35'},
      tertiary:{name:'Lavendel',color:'#b8a0ed',ink:'#d3befd',soft:'#36294f',onColor:'#282035'}},
  },
  {
    id:'fruit-pop',name:'Fruit Pop',description:'Neon-Pink, Limette und Mandarine auf neutralem Graphit.',
    light:{canvas:'#f6f6f6',surface:'#ffffff',subtle:'#fafafa',text:'#222222',muted:'#626262',border:'#e2e2e2',
      primary:{name:'Dragonfruit',color:'#cb0b64',ink:'#b00956',soft:'#ffeaf3',onColor:'#ffffff',hover:'#ae0955'},
      secondary:{name:'Limette',color:'#4d7500',ink:'#426500',soft:'#f0f8dc',onColor:'#ffffff',deep:'#202020'},
      tertiary:{name:'Mandarine',color:'#b84d0a',ink:'#9d3e05',soft:'#fff0df',onColor:'#ffffff'}},
    dark:{canvas:'#101010',surface:'#1b1b1b',subtle:'#151515',text:'#f5f5f5',muted:'#aaaaaa',border:'#363636',
      primary:{name:'Neon-Pink',color:'#ff3fa4',ink:'#ff71ba',soft:'#292929',onColor:'#111111',hover:'#ff70ba'},
      secondary:{name:'Neon-Limette',color:'#c6ff3d',ink:'#c6ff3d',soft:'#292929',onColor:'#111111',deep:'#151515'},
      tertiary:{name:'Neon-Mandarine',color:'#ff942e',ink:'#ffad5c',soft:'#292929',onColor:'#111111'}},
  },
  {
    id:'high-contrast',name:'High Contrast',description:'Starke Textkontraste, klare Konturen und sichtbarer Fokus.',contrast:'high',
    light:{canvas:'#ffffff',surface:'#ffffff',subtle:'#f4f4f4',text:'#000000',muted:'#333333',border:'#595959',
      primary:{name:'Royalblau',color:'#00338d',ink:'#00296e',soft:'#f0f3ff',onColor:'#ffffff',hover:'#00296e'},
      secondary:{name:'Tiefes Türkis',color:'#004c44',ink:'#003c35',soft:'#eefaf8',onColor:'#ffffff',deep:'#101010'},
      tertiary:{name:'Violett',color:'#5b186f',ink:'#4b125e',soft:'#faf0ff',onColor:'#ffffff'}},
    dark:{canvas:'#000000',surface:'#0b0b0b',subtle:'#151515',text:'#ffffff',muted:'#dddddd',border:'#aaaaaa',
      primary:{name:'Signalgelb',color:'#ffdf00',ink:'#ffdf00',soft:'#171717',onColor:'#000000',hover:'#fff185'},
      secondary:{name:'Cyan',color:'#00e5ff',ink:'#00e5ff',soft:'#171717',onColor:'#000000',deep:'#000000'},
      tertiary:{name:'Helles Violett',color:'#e5bdff',ink:'#e5bdff',soft:'#171717',onColor:'#000000'}},
  },
  {
    id:'ink',name:'Ink',description:'Pures Weiß, tiefes Schwarz und fein abgestufte neutrale Grautöne.',
    // Adapted from the neutral semantic palette: https://ui.shadcn.com/docs/theming
    // Accent roles remain distinct data roles; all three are intentionally achromatic.
    light:{canvas:'#ffffff',surface:'#ffffff',subtle:'#fafafa',text:'#0a0a0a',muted:'#737373',border:'#e5e5e5',
      primary:{name:'Schwarz',color:'#171717',ink:'#171717',soft:'#f5f5f5',onColor:'#fafafa',hover:'#303030'},
      secondary:{name:'Graphit',color:'#404040',ink:'#404040',soft:'#f5f5f5',onColor:'#ffffff',deep:'#171717'},
      tertiary:{name:'Schiefergrau',color:'#525252',ink:'#525252',soft:'#e5e5e5',onColor:'#ffffff'}},
    dark:{canvas:'#0a0a0a',surface:'#171717',subtle:'#171717',text:'#fafafa',muted:'#a3a3a3',border:'#303030',
      primary:{name:'Weiß',color:'#e5e5e5',ink:'#fafafa',soft:'#262626',onColor:'#171717',hover:'#fafafa'},
      secondary:{name:'Silber',color:'#d4d4d4',ink:'#d4d4d4',soft:'#262626',onColor:'#171717',deep:'#0a0a0a'},
      tertiary:{name:'Neutralgrau',color:'#a3a3a3',ink:'#a3a3a3',soft:'#262626',onColor:'#0a0a0a'}},
  },
] satisfies readonly GoodThemeDefinition[];
