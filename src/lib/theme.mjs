// Dark is a CAD screen in model space, where layers carry colour.
// Light is the same drawing plotted on paper, where every layer prints as ink.
export const themes = {
  light: {
    name: 'light', paper: '#ffffff', ink: '#15181c', mid: '#535d68', faint: '#b9c1ca', hair: '#dfe4e9',
    open: '#15181c', mark: '#ffe14d', markLine: '#e8c400', onMark: '#15181c', red: '#cf222e', furn: '#4a535d',
  },
  dark: {
    name: 'dark', paper: '#0d1117', ink: '#f0f3f6', mid: '#a3adb8', faint: '#434d58', hair: '#262e37',
    open: '#2589a5', mark: '#ffd84a', markLine: '#ffd84a', onMark: '#0d1117', red: '#ff7b72', furn: '#737a82',
  },
};
