import {images} from '../constants';
import EN from '../ConservationData/en';
import TR from '../ConservationData/tr';

const LANGUAGES = [
  {
    id: '1',
    lang: 'Türkçe',
    langCode: 'tr',
    image: images.tr,
    conversationData: TR,
  },
  {
    id: '2',
    lang: 'English',
    langCode: 'en',
    image: images.en,
    conversationData: EN,
  },
];

export default LANGUAGES;
