import LocalizedStrings from 'react-native-localization';

const languages = {
  tr: require('./languages/tr.json'),
  en: require('./languages/en.json'),
  ar: require('./languages/ar.json'),
  de: require('./languages/de.json'),
  es: require('./languages/es.json'),
  fr: require('./languages/fr.json'),
  id: require('./languages/id.json'),
  it: require('./languages/it.json'),
  pt: require('./languages/pt.json'),
};

const Lang = new LocalizedStrings(languages);
export default Lang;
