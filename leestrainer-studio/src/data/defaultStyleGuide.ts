import type { AiDensity, StoryStyleGuide } from '../types/project';

export const FIXED_STYLE_NAME = 'Estafette Kinderboek';
export const DEFAULT_DENSITY: AiDensity = 'balanced';

export const DEFAULT_STYLE_GUIDE: StoryStyleGuide = {
  preset: 'estafette',
  palette: ['#0069B4', '#961982', '#93D00F', '#FFD166', '#EB5A0A', '#D9F1FB'],
  characterNotes: 'Vriendelijke figuren met ronde vormen, sprekende ogen en heldere contrastkleuren.',
  worldNotes: 'Gelaagd landschap met zachte luchten, afgeronde heuvels en goed leesbare voor- en achtergrond.',
  strokeStyle: 'Subtiele gekleurde of afgeronde lijnen, zonder harde zwarte randen.',
};
