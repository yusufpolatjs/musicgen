import LocalizedStrings from 'react-native-localization';

const languages = {
  tr: require('./languages/tr.json'),
  en: require('./languages/en.json'),
};

const Lang = new LocalizedStrings(languages);
export default Lang;
