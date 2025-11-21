import React, {useEffect, useState} from 'react';
import {observer} from 'mobx-react-lite';
import {
  Alert,
  BackHandler,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {FONTS, images} from '../../constants';
import store from '../../store/store';
import {hp, RFValue, wp} from '../../helpers/Responsive';
import Lang from '../../language';
import HandleRequest from '../../services/requestHandlers';
import AnimatedCheckbox from '../../components/AnimatedCheckbox';
import UTILITY from '../../helpers/Utility';
import EN from '../../ConservationData/en';

const Analyze = observer(
  ({
    props,
    navigation: {replace, navigate, goBack, isFocused, reset},
    route: {params},
  }) => {
    // Örnek veriler
    const _firstTodo = [
      {
        key: Lang.analyze_01,
        label: Lang.analyze_01,
        checked: false,
      },
    ];

    const _remainingTodos = [
      Lang.analyze_02,
      Lang.analyze_03,
      Lang.analyze_04,
      Lang.analyze_06,
      Lang.analyze_05,
    ].map(item => {
      return {
        key: item,
        label: item,
        checked: false,
      };
    });

    const [firstTodo, setFirstTodo] = useState(_firstTodo);
    const [remainingTodos, setRemainingTodos] = useState(_remainingTodos);
    const [currentStep, setCurrentStep] = useState(0);
    const [dots, setDots] = useState('');
    const [showParticipantModal, setShowParticipantModal] = useState(false);

    // Nokta animasyonu
    useEffect(() => {
      const interval = setInterval(() => {
        setDots(prevDots => {
          if (prevDots.length >= 3) return '';
          return prevDots + '.';
        });
      }, 500);

      return () => clearInterval(interval);
    }, [store.SelectParticiapant]);

    // İlk todo'yu hemen tamamla ve modal'ı aç
    useEffect(() => {
      // İlk todo'yu 2 saniye sonra tamamla
      if (
        !store.SelectParticiapant &&
        !showParticipantModal &&
        !store.selectedParticiapant?.id
      ) {
        setTimeout(() => {
          const newFirstTodo = firstTodo.map(todo => ({
            ...todo,
            checked: true,
          }));
          setFirstTodo(newFirstTodo);

          // Modal'ı aç
          setShowParticipantModal(true);
          store.update('SelectParticiapant', true);
        }, 2000);
      }
    }, [firstTodo]);

    // Modal kapandıktan sonra diğer todolara devam et
    useEffect(() => {
      let interval;
      let readyCount = 0;

      async function summaryDetail() {
        const response = await HandleRequest.handleSummaryDetail(
          store.selectedSummary.id,
        );

        return response;
      }

      // Recursive fonksiyon - llm_processing durumunda tekrar çağırır
      async function checkSummaryStatus() {
        try {
          const response = await summaryDetail();
          store.update('dataIsDemo', false);
          store.update('alreadyPlayed', 0);

          if (
            response?.analysis?.status === 'llm_processing' &&
            store.isPremium &&
            readyCount < 1
          ) {
            // 3 saniye bekle ve tekrar dene
            await UTILITY.sleep(8000);
            readyCount++;
            return checkSummaryStatus(); // Recursive çağrı
          }

          if (response?.analysis?.has_llm_report) {
            store.update('selectedSummaryData', response?.analysis);
          } else {
            if (store.isPremium) {
              store.update('selectedSummaryData', {
                ...response?.analysis,
                has_llm_report: true,
                refreshRequired: true,
                music_analysis: null,
                first_installation: true,
              });
            } else {
              store.update('selectedSummaryData', {
                ...response?.analysis,
                has_llm_report: true,
                llm_report: EN.llm_report,
                music_analysis: null,
              });
            }
          }
          // Son stepi burda arttır
          setCurrentStep(prevStep => {
            const nextStep = prevStep + 1;
            // Tüm önceki todo'ları ve bir sonraki todo'yu işaretle
            setRemainingTodos(prevTodos =>
              prevTodos.map((todo, index) => ({
                ...todo,
                checked: index <= nextStep,
              })),
            );

            return nextStep;
          });

          // İşlem tamamlandı, devam et
          if (response?.analysis) {
            store.update('analysis_summaries', [
              {
                conversation_type: response?.analysis?.conversation_type,
                date_created: response?.analysis?.date_created,
                first_date: response?.analysis?.first_date,
                has_llm_report: response?.analysis?.has_llm_report,
                id: response?.analysis?.id,
                item_count: response?.analysis?.message_count,
                last_date: response?.analysis?.last_date,
                participants: response?.analysis?.participants,
                source_type: response?.analysis?.source_type,
                status: response?.analysis?.status,
                title: response?.analysis?.title,
                user_participant_id: response?.analysis?.user_participant_id,
              },
              ...store.analysis_summaries,
            ]);
          }
          UTILITY.sleep(100);
          reset({
            index: 0,
            routes: [{name: 'Preview'}],
          });
          store.update('newSummaryType', null);
          store.update('newSummaryFilePath', '');
          store.update('selectedSummary', {
            id: null,
            title: null,
          });
          store.update('selectedParticiapant', []);
        } catch (error) {
          console.error('Summary detail hatası:', error);
        }
      }

      if (store.selectedParticiapant?.length > 0) {
        setShowParticipantModal(false);

        // Modal kapandıktan sonra kısa bir bekleme süresi
        setTimeout(async () => {
          // İlk todo'yu hemen işaretle
          setRemainingTodos(prevTodos =>
            prevTodos.map((todo, index) => ({
              ...todo,
              checked: index === 0,
            })),
          );
          setCurrentStep(0);

          // Diğer todolar için interval başlat
          interval = setInterval(() => {
            setCurrentStep(prevStep => {
              const nextStep = prevStep + 1;

              if (nextStep >= _remainingTodos.length - 1) {
                clearInterval(interval);

                // Recursive fonksiyonu çağır
                checkSummaryStatus();
                return prevStep;
              }

              // Sadece bir sonraki todo'yu işaretle
              setRemainingTodos(prevTodos =>
                prevTodos.map((todo, index) => ({
                  ...todo,
                  checked: index === nextStep || todo.checked,
                })),
              );

              return nextStep;
            });
          }, 2000);
        }, 500);
      }

      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    }, [store.selectedParticiapant]);

    useEffect(() => {
      const backAction = () => {
        if (isFocused()) {
          return true;
        }
        return false;
      };
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );
      () => backHandler.remove();
    }, []);

    return (
      <ImageBackground
        source={
          store.theme?.colors?.background === '#080808'
            ? images.onboarding_dark_bg
            : images.onboarding_light_bg
        }
        style={[styles.container]}>
        <Image
          source={images.star}
          tintColor={store.theme.colors.mainPrimaryBlack}
          style={{
            width: wp(20),
            height: wp(20),
            alignSelf: 'flex-start',
            marginBottom: hp(2),
            tintColor: store.theme.colors.text,
          }}
        />
        <Text style={[styles.title, {color: store.theme.colors.text}]}>
          {Lang.analyze_page_title}
        </Text>

        <View style={styles.checklistContainer}>
          {/* İlk todo */}
          {firstTodo.map((todo, index) => {
            return (
              <View key={todo.key} style={{marginBottom: hp(1.5)}}>
                <AnimatedCheckbox
                  checked={todo.checked}
                  text={
                    todo.label +
                    ' ' +
                    (index === 0 && !todo.checked ? dots : '')
                  }
                  size={24}
                />
              </View>
            );
          })}

          {/* Diğer todolar */}
          {remainingTodos.map((todo, index) => {
            return (
              <View key={todo.key} style={{marginBottom: hp(1.5)}}>
                <AnimatedCheckbox
                  checked={todo.checked}
                  text={
                    todo.label +
                    ' ' +
                    (index === currentStep + 1 &&
                    !todo.checked &&
                    firstTodo[0].checked
                      ? dots
                      : '')
                  }
                  size={24}
                />
              </View>
            );
          })}
        </View>
      </ImageBackground>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: hp(10),
    paddingHorizontal: wp(5),
  },
  title: {
    fontSize: RFValue(38),
    fontFamily: FONTS.black,
    color: '#fff',
    marginBottom: hp(1),
    lineHeight: hp(6),
    width: wp(80),
  },
  content: {
    fontSize: RFValue(14),
    fontFamily: FONTS.regular,
    color: '#fff',
    marginBottom: hp(1),
    lineHeight: hp(3),
  },
  checklistContainer: {
    marginTop: hp(5),
    marginBottom: hp(5),
  },
});

export default Analyze;
