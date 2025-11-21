import EN from './en';
import store from '../store/store';
import LANGUAGES from '../language/Languages';

const selectDemoData = async () => {
  const lang = store.appLang;
  const langIsExist = LANGUAGES.find(item => item.langCode === lang);
  if (langIsExist) {
    return langIsExist.conversationData;
  }
  return EN;
};

export {selectDemoData};
