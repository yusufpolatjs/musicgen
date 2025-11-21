import React, {useEffect, useState, useCallback} from 'react';
import {observer} from 'mobx-react-lite';
import {
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';
import {FONTS, images} from '../../constants';
import store from '../../store/store';
import {height, hp, RFValue, wp} from '../../helpers/Responsive';
import Lang from '../../language';
import HandleRequest from '../../services/requestHandlers';
import {CustomButton, GradientText} from '../../components';
import moment from 'moment';
import UTILITY from '../../helpers/Utility';
import EN from '../../ConservationData/en';

const Analyze = observer(
  ({
    props,
    navigation: {replace, navigate, goBack, reset},
    route: {params},
  }) => {
    const [analysisData, setAnalysisData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [musicAnalysis, setMusicAnalysis] = useState(null);
    const [musicStatus, setMusicStatus] = useState(null);

    const data = [
      {
        type: 'romantic',
        color: ['#FC5043', '#FC4399'],
        icon: '❤️',
      },
      {
        type: 'friendship',
        color: ['#FCDA43', '#FCB243'],
        icon: '👯',
      },
      {
        type: 'family',
        color: ['#FC5043', '#FC4399'],
        icon: '🌸',
      },
      {
        type: 'work',
        color: ['#D0623B', '#F2A56A'],
        icon: '💼',
      },
      {
        type: 'group',
        color: ['#3B9ED0', '#6AB3F2'],
        icon: '💬',
      },
    ];

    const handleAnalyze = useCallback(async () => {
      try {
        const response = await HandleRequest.handleSummaryDetail(params.id);

        const musicStatusResponse = await HandleRequest.handleMusicStatus(
          params.id,
        );

        if (
          musicStatusResponse?.data?.music_generation_status ===
          'music_generated'
        ) {
          setMusicAnalysis(musicStatusResponse?.data);
          setMusicStatus(musicStatusResponse?.data?.music_generation_status);
        }

        setMusicStatus(musicStatusResponse?.data?.music_generation_status);

        if (response && response.success && response.analysis) {
          setAnalysisData(response.analysis);
          setLoading(false);
        }
        if (store.isPremium && !response?.analysis?.has_llm_report) {
          await HandleRequest.handleAdvancedAnalysis(params.id);
          await HandleRequest.handleAnalyzeMusic(params.id);
        }
      } catch (error) {
        setLoading(false);
      }
    }, [params.id]);

    useEffect(() => {
      handleAnalyze();
      store.update('selectedSummaryId', params.id);
      store.update('musicCreated', false);
      store.update('musicStatusNotification', false);
    }, [
      params.id,
      handleAnalyze,
      store.musicStatusNotification,
      store.musicCreated,
    ]);

    const findTime = time => {
      if (time < 12) {
        return Lang.morning;
      } else if (time < 18) {
        return Lang.afternoon;
      } else {
        return Lang.evening;
      }
    };

    const renderGeneralStats = () => {
      if (!analysisData) return null;

      return (
        <View style={styles.generalStatsContainer}>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              rowGap: hp(2),
            }}>
            <View
              style={[
                styles.statItem,
                {
                  backgroundColor: !store.isDarkMode
                    ? store.theme?.colors?.llmCardBackground
                    : store.theme?.colors?.surface,
                  width: wp(45),
                },
              ]}>
              <Image
                style={{width: wp(7), height: wp(7), tintColor: '#DA60D8'}}
                source={images.chat}
                resizeMode="contain"
              />

              <View
                style={{
                  alignItems: 'flex-start',
                  rowGap: hp(0.5),
                }}>
                <Text
                  style={{
                    fontSize: RFValue(9),
                    fontFamily: FONTS.regular,
                    color: store.theme?.colors?.text,
                  }}>
                  {Lang.detail_page_01}
                </Text>
                <Text
                  style={{
                    fontSize: RFValue(12),
                    fontFamily: FONTS.medium,
                    color: store.theme?.colors?.text,
                    filter:
                      !store.isPremium && Platform.OS !== 'ios'
                        ? store.LayoutPremiumStatus.TotalMessage
                          ? 'blur(5px)'
                          : undefined
                        : undefined,
                  }}>
                  {!store.isPremium
                    ? store.LayoutPremiumStatus.TotalMessage
                      ? '✱✱✱✱'
                      : analysisData.message_count
                    : analysisData.message_count}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statItem,
                {
                  backgroundColor: !store.isDarkMode
                    ? store.theme?.colors?.llmCardBackground
                    : store.theme?.colors?.surface,
                  width: wp(45),
                },
              ]}>
              <Image
                style={{width: wp(7), height: wp(7), tintColor: '#5B9E8F'}}
                source={images.firstMessage}
                resizeMode="contain"
              />

              <View
                style={{
                  alignItems: 'flex-start',
                  rowGap: hp(0.5),
                }}>
                <Text
                  style={{
                    fontSize: RFValue(9),
                    fontFamily: FONTS.regular,
                    color: store.theme?.colors?.text,
                  }}>
                  {Lang.detail_page_02}
                </Text>
                <Text
                  style={{
                    fontSize: RFValue(12),
                    fontFamily: FONTS.medium,
                    color: store.theme?.colors?.text,
                    filter:
                      !store.isPremium && Platform.OS !== 'ios'
                        ? store.LayoutPremiumStatus.StoryBeginningTime
                          ? 'blur(5px)'
                          : undefined
                        : undefined,
                  }}>
                  {!store.isPremium
                    ? store.LayoutPremiumStatus.StoryBeginningTime
                      ? '✱✱-✱✱-✱✱✱✱'
                      : moment(analysisData?.first_date || '').format(
                          'DD.MM.YYYY',
                        )
                    : moment(analysisData?.first_date || '').format(
                        'DD.MM.YYYY',
                      )}
                </Text>
              </View>
            </View>
          </View>
          <ImageBackground
            source={images.morning}
            borderRadius={wp(4)}
            style={styles.timeContainer}>
            <Text
              style={{
                fontSize: RFValue(7),
                fontFamily: FONTS.regular,
                color: '#fff',
              }}>
              {Lang.detail_page_03}
            </Text>
            <Text
              style={[
                styles.timeText,
                {
                  filter:
                    !store.isPremium && Platform.OS !== 'ios'
                      ? store.LayoutPremiumStatus.FavoriteTime
                        ? 'blur(8px)'
                        : undefined
                      : undefined,
                },
              ]}>
              {!store.isPremium
                ? store.LayoutPremiumStatus.FavoriteTime
                  ? '✱✱✱✱✱✱'
                  : findTime(
                      moment(analysisData?.first_date || '').format('HH'),
                    )
                : findTime(moment(analysisData?.first_date || '').format('HH'))}
            </Text>
          </ImageBackground>
        </View>
      );
    };

    const renderDetail = () => {
      return (
        <View style={styles.detailContainer}>
          <GradientText
            text={moment(analysisData?.first_date)?.year()}
            gradient={
              data?.find(item => item.type === analysisData?.conversation_type)
                ?.color || ['#FC5043', '#FC4399']
            }
            textStyle={{
              fontSize: RFValue(70),
              fontWeight: FONTS.black,
            }}
            height={Platform.OS === 'ios' ? RFValue(70) : null}
          />
          <View
            style={[
              styles.iconContainer,
              {
                borderColor: store.theme?.colors?.border,
                backgroundColor: store.theme?.colors?.mainPrimaryBlack,
              },
            ]}>
            <Text
              style={{
                fontSize: wp(10),
              }}>
              {
                data?.find(
                  item => item.type === analysisData?.conversation_type,
                )?.icon
              }
            </Text>
          </View>
          <Text
            style={[
              styles.detailText,

              {
                color: store.theme?.colors?.text,
                marginBottom: hp(2),
              },
            ]}>
            {Lang[analysisData?.conversation_type]}
          </Text>
          <Text
            style={[
              styles.detailDescription,
              {
                color: store.theme?.colors?.text,
              },
            ]}>
            {analysisData?.participants[0]?.display_name} &{' '}
            {analysisData?.participants[1]?.display_name}
          </Text>
        </View>
      );
    };

    const renderFirstMessage = () => {
      return (
        <View
          style={[
            styles.firstMessageContainer,
            {
              backgroundColor: store.theme?.colors?.surface,
              borderColor: store.theme?.colors?.border,
            },
          ]}>
          <Image
            style={{
              width: wp(100),
              height: hp(100),
              position: 'absolute',
              opacity: 0.3,
            }}
            source={images.firstMessageBg}
            resizeMode="cover"
          />

          <Text
            style={[
              styles.firstMessageTitle,
              {color: store.theme?.colors?.text},
            ]}>
            {Lang.detail_page_04}
          </Text>

          <View
            style={{
              width: wp(80),
              rowGap: hp(0.5),
              marginTop: hp(2),
            }}>
            {analysisData?.conversation_metrics_raw?.first_messages
              ?.slice(0, 3)
              ?.map((item, index) => {
                const sender =
                  item?.sender_id === analysisData?.participants[0]?.id;
                return (
                  <View
                    style={{
                      maxWidth: wp(50),
                      alignSelf: sender ? 'flex-end' : 'flex-start',
                      backgroundColor: sender ? '#2A2A2A' : '#E7E7E7',
                      padding: wp(2),
                      borderRadius: wp(4),
                    }}
                    key={'firstMessage' + index}>
                    <Image
                      style={[
                        {
                          tintColor: sender ? '#2A2A2A' : '#E7E7E7',
                          right: sender ? wp(-1) : undefined,
                          left: sender ? undefined : wp(-1),
                          transform: [{scaleX: sender ? 1 : -1}],
                        },
                        styles.messagePart,
                      ]}
                      source={images.messagePart}
                      resizeMode="contain"
                    />
                    <Text
                      style={{
                        color: sender ? '#fff' : '#000',
                        filter:
                          !store.isPremium && Platform.OS !== 'ios'
                            ? store.LayoutPremiumStatus.StoryBeginning
                              ? 'blur(5px)'
                              : undefined
                            : undefined,
                      }}>
                      {item.content}
                    </Text>
                  </View>
                );
              })}
          </View>
        </View>
      );
    };

    const renderStreak = () => {
      const RenderComponent = ({type, title, count}) => {
        return (
          <View
            style={[
              styles.streakInContainer,
              {
                backgroundColor: type === 'longest' ? '#FFADE3' : '#5C59ED',
              },
            ]}>
            <View>
              <Text
                style={[
                  styles.streakTitle,
                  {
                    color: type === 'longest' ? '#9E5886' : '#D9D9FF',
                    marginBottom: hp(0.5),
                  },
                ]}>
                {title}
              </Text>
              <Text
                style={[
                  styles.streakCount,
                  {color: type === 'longest' ? '#5C59ED' : '#FFADE3'},
                ]}>
                {Lang.detail_page_07?.replace(
                  '$count',
                  !store.isPremium
                    ? store.LayoutPremiumStatus.MostActiveStreak
                      ? '✱✱'
                      : count
                    : count,
                )}
              </Text>
            </View>
            <Image
              style={{width: wp(10), height: wp(10)}}
              source={
                type === 'longest' ? images.purpleFlame : images.pinkFlame
              }
              resizeMode="contain"
            />
          </View>
        );
      };
      return (
        <View style={styles.streakContainer}>
          <RenderComponent
            type="longest"
            title={Lang.detail_page_05}
            count={
              analysisData?.conversation_metrics_raw?.message_streaks?.general
                ?.longest?.days
            }
          />
          <RenderComponent
            type="latest"
            title={Lang.detail_page_06}
            count={
              analysisData?.conversation_metrics_raw?.message_streaks?.general
                ?.latest?.days
            }
          />
        </View>
      );
    };

    const renderMostUsedWords = () => {
      const RenderComponent = ({title, description, type}) => {
        return (
          <View
            style={[
              styles.mostUsedWordsContainer,
              {
                backgroundColor: !store.isDarkMode
                  ? store.theme?.colors?.llmCardBackground
                  : store.theme?.colors?.surface,
              },
            ]}>
            <View
              style={{
                flex: 1,
                width: wp(80),
                paddingTop: hp(1),
                flexWrap: 'wrap',
                alignSelf: 'flex-start',
              }}>
              <GradientText
                text={
                  !store.isPremium
                    ? type === 'love'
                      ? store.LayoutPremiumStatus.EmotionalExpressions
                        ? '✱✱✱✱'
                        : title
                      : store.LayoutPremiumStatus.MostUsedWordsPerson
                      ? '✱✱✱✱'
                      : title
                    : title
                }
                gradient={['#FC5043', '#FC4399']}
                textStyle={{
                  fontSize: RFValue(18),
                  fontWeight: FONTS.black,
                  textAlign: 'left',
                }}
                height={Platform.OS === 'ios' ? RFValue(22) : null}
              />
            </View>

            <Text
              style={[
                styles.mostUsedWordsDescription,
                {color: store.theme?.colors?.text},
              ]}>
              {description}
            </Text>
          </View>
        );
      };

      const mostUsedWords = Object.entries(
        analysisData?.conversation_metrics_raw?.common_words?.top_overall,
      )?.sort(([, a], [, b]) => b - a)[0][0];

      const mostUsedLoveExpressions = Object.entries(
        analysisData?.conversation_metrics_raw?.love_expressions
          ?.by_expression || {},
      )?.sort(([, a], [, b]) => b - a)[0]?.[0];

      return (
        <View style={[styles.streakContainer, {flexDirection: 'column'}]}>
          <RenderComponent
            title={mostUsedWords || Lang.detail_page_21}
            description={Lang.detail_page_08}
          />

          <RenderComponent
            title={mostUsedLoveExpressions || Lang.detail_page_22}
            description={Lang.detail_page_09}
            type="love"
          />
        </View>
      );
    };

    const renderMostUsedEmojis = () => {
      return (
        <View
          style={[
            styles.mostUsedEmojisContainer,
            {
              backgroundColor: !store.isDarkMode
                ? store.theme?.colors?.llmCardBackground
                : store.theme?.colors?.surface,
              flexDirection:
                Object.entries(
                  analysisData?.conversation_metrics_raw?.emoji_usage
                    ?.top_overall,
                )?.length > 0
                  ? 'row'
                  : 'column',
              justifyContent:
                Object.entries(
                  analysisData?.conversation_metrics_raw?.emoji_usage
                    ?.top_overall,
                )?.length > 0
                  ? 'space-between'
                  : 'center',
            },
          ]}>
          <Text
            style={[
              styles.mostUsedEmojisText,
              {color: store.theme?.colors?.text},
            ]}>
            {Lang.detail_page_10}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              columnGap: wp(2),
            }}>
            {Object.entries(
              analysisData?.conversation_metrics_raw?.emoji_usage?.top_overall,
            )?.length > 0 ? (
              Object.entries(
                analysisData?.conversation_metrics_raw?.emoji_usage
                  ?.top_overall,
              )
                ?.sort(([, a], [, b]) => b - a)
                ?.slice(0, 3)
                ?.map(([key, value]) => {
                  return (
                    <View
                      key={'mostUsedEmojis' + key}
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        rowGap: hp(0.5),
                      }}>
                      <Text
                        style={{
                          fontSize: wp(8),
                          filter:
                            !store.isPremium && Platform.OS !== 'ios'
                              ? store.LayoutPremiumStatus.MostUsedEmojisPerson
                                ? 'blur(10px)'
                                : undefined
                              : undefined,
                        }}>
                        {store.isPremium
                          ? Platform.OS !== 'ios'
                            ? store.LayoutPremiumStatus.MostUsedEmojisPerson
                              ? '❓'
                              : key
                            : key
                          : '❓'}
                      </Text>
                    </View>
                  );
                })
            ) : (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: hp(1),
                }}>
                <Text
                  style={[
                    styles.mostUsedEmojisText,
                    {
                      color: '#ffff',
                      filter:
                        !store.isPremium && Platform.OS !== 'ios'
                          ? store.LayoutPremiumStatus.MostUsedEmojis
                            ? 'blur(5px)'
                            : undefined
                          : undefined,
                    },
                  ]}>
                  {Lang.detail_page_12}
                </Text>
              </View>
            )}
          </View>
        </View>
      );
    };

    const handleDelete = async () => {
      try {
        const response = await HandleRequest.handleDeleteSummary(
          store.selectedSummaryId,
        );

        if (response && response.success) {
          store.update(
            'analysis_summaries',
            store.analysis_summaries.filter(
              item => item.id !== store.selectedSummaryId,
            ),
          );
          store.update('selectedSummaryId', null);
          Platform.OS === 'ios'
            ? reset({
                index: 0,
                routes: [{name: 'Main'}],
              })
            : replace('Main');
        }
      } catch (error) {
        console.log('handleDelete Error: ', error);
      }
    };

    const Header = useCallback(() => {
      return (
        <View style={styles.header}>
          <TouchableOpacity
            style={{
              width: wp(11),
              height: wp(11),
              alignSelf: 'flex-end',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: wp(100),
              borderColor: !store.isDarkMode ? 'transparent' : '#fff2',
              backgroundColor: !store.isDarkMode
                ? 'rgba(28, 28, 30, 0.05)'
                : '#fff1',
              borderWidth: 1,
            }}
            onPress={() => goBack()}>
            <Image
              resizeMode="contain"
              source={images.arrow}
              style={[
                styles.headerIcon,
                {tintColor: store.theme?.colors?.text},
              ]}
            />
          </TouchableOpacity>
          <Text style={[styles.title, {color: store.theme?.colors?.text}]}>
            {Lang.detail_page_17}
          </Text>
          <TouchableOpacity
            style={{
              width: wp(11),
              height: wp(11),
              alignSelf: 'flex-end',
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: wp(100),
              borderColor: !store.isDarkMode ? 'transparent' : '#fff2',
              backgroundColor: !store.isDarkMode
                ? 'rgba(28, 28, 30, 0.05)'
                : '#fff1',
              borderWidth: 1,
            }}
            onPress={async () => {
              UTILITY.Vibrate('soft');
              store.update('CustomModal', true);
              UTILITY.sleep(100);
              store.update('customModalProps', {
                title: Lang.detail_page_32,
                description: Lang.detail_page_13,
                mainButton: {
                  text: Lang.detail_page_16,
                  color: store.theme?.colors?.text,
                },
                buttons: [
                  {
                    text: Lang.delete_account_button,
                    color: 'red',
                    onPress: handleDelete,
                  },
                ],
              });
            }}>
            <Image
              resizeMode="contain"
              source={images.trash}
              style={{
                tintColor: store.theme?.colors?.text,
                width: wp(5),
                height: wp(5),
              }}
            />
          </TouchableOpacity>
        </View>
      );
    }, [analysisData]);

    const getAnalyze = () => {
      try {
        store.update('dataIsDemo', false);
        store.update('alreadyPlayed', 0);
        console.log('musicAnalysis', musicAnalysis);

        if (analysisData?.has_llm_report) {
          store.update('selectedSummaryData', {
            ...analysisData,
            music_analysis: musicAnalysis,
          });
          reset({
            index: 0,
            routes: [{name: 'Preview'}],
          });
        } else {
          if (!store.isPremium) {
            store.update('selectedSummaryData', {
              ...analysisData,
              has_llm_report: true,
              llm_report: EN.llm_report,
              music_analysis: null,
            });
          } else {
            store.update('selectedSummaryData', {
              ...analysisData,
              has_llm_report: true,
              refreshRequired: true,
              music_analysis: null,
            });
          }
        }
        reset({
          index: 0,
          routes: [{name: 'Preview'}],
        });
      } catch (error) {
        console.log('handleAnalyze Error: ', error);
      }
    };

    const handleCustomModal = (
      title,
      description,
      mainButtonText,
      mainButtonColor,
    ) => {
      UTILITY.Vibrate('soft');
      store.update('CustomModal', true);
      UTILITY.sleep(100);
      store.update('customModalProps', {
        title: title,
        description: description,
        mainButton: {
          text: mainButtonText,
          color: mainButtonColor,
        },
      });
    };

    const getAnalyzeMusic = async () => {
      try {
        if (musicStatus !== 'music_generated') {
          const musicStatusResponse = await HandleRequest.handleMusicStatus(
            store.selectedSummaryId,
          );
          setMusicStatus(musicStatusResponse?.data?.music_generation_status);
          if (
            musicStatusResponse?.data?.music_generation_status ===
            'music_generated'
          ) {
            setMusicAnalysis(musicStatusResponse?.data);
            return getAnalyzeMusic();
          }
          if (
            musicStatusResponse?.data?.music_generation_status === 'processing'
          ) {
            handleCustomModal(
              Lang.Custom_Modal_Text_01,
              Lang.Custom_Modal_Text_02,
              Lang.detail_page_26,
              store.theme?.colors?.text,
            );
            return;
          }

          if (
            musicStatusResponse?.data?.music_generation_status ===
            'suno_request_sent'
          ) {
            handleCustomModal(
              Lang.Custom_Modal_Text_03,
              Lang.Custom_Modal_Text_04,
              Lang.detail_page_26,
              store.theme?.colors?.text,
            );
            return;
          }
          const response = await HandleRequest.handleAnalyzeMusic(
            store.selectedSummaryId,
          );
          if (response?.data?.status === 'analysis_completed') {
            store.update(
              'selectedMusic',
              response?.data?.music_analysis?.song_versions,
            );
            store.update('CreateMusic', true);
          } else {
            handleCustomModal(
              Lang.Custom_Modal_Text_03,
              Lang.Custom_Modal_Text_04,
              Lang.detail_page_26,
              store.theme?.colors?.text,
            );
          }
        } else {
          navigate('Player', {musicAnalysis});
        }
      } catch (error) {
        console.log('getAnalyzeMusic Error: ', error);
      }
    };

    const renderMusicButton = useCallback(() => {
      return (
        <TouchableOpacity
          onPress={() => {
            UTILITY.Vibrate('soft');
            if (store.isPremium) {
              if (musicStatus === 'suno_request_sent') {
                handleCustomModal(
                  Lang.Custom_Modal_Text_03,
                  Lang.Custom_Modal_Text_04,
                  Lang.detail_page_26,
                  store.theme?.colors?.text,
                );
                return;
              }
              getAnalyzeMusic();
            } else {
              navigate('Premium');
            }
          }}
          style={[
            styles.button,
            {
              backgroundColor: store.theme?.colors?.buttonBackground,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}>
          <Text
            style={[
              styles.buttonText,
              {color: store.theme?.colors?.backgroundGray},
            ]}>
            {(musicStatus === 'music_generated' && Lang.detail_page_24) ||
              (musicStatus === 'processing' && Lang.detail_page_23) ||
              (musicStatus === 'suno_request_sent' && Lang.detail_page_25) ||
              Lang.detail_page_23}
          </Text>
        </TouchableOpacity>
      );
    }, [musicStatus]);

    return (
      <View
        style={[
          styles.container,
          {backgroundColor: store.theme?.colors?.background},
        ]}>
        <StatusBar backgroundColor={'transparent'} translucent />

        <Header />

        {(analysisData === null || analysisData?.status === 'failed') &&
        !loading ? (
          <View style={styles.loadingContainer}>
            <Text
              style={{
                color: store.theme?.colors?.text,
                fontSize: RFValue(12),
                fontFamily: FONTS.regular,
                textAlign: 'center',
                marginBottom: hp(2),
                marginTop: hp(-10),
                width: wp(80),
              }}>
              {Lang.detail_page_18}
            </Text>

            <CustomButton
              text={Lang.detail_page_19}
              colors={store.isDarkMode ? ['#fff', '#fff'] : ['#000', '#000']}
              textStyle={{
                fontSize: RFValue(12),
                color: store.theme?.colors?.crossText,
              }}
              onPress={() => {
                replace('Main');
              }}
            />
          </View>
        ) : loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={store.theme?.colors?.text} />
            <Text
              style={[styles.loadingText, {color: store.theme?.colors?.text}]}>
              {Lang.detail_page_20}
            </Text>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            style={styles.scrollView}
            contentContainerStyle={{
              rowGap: hp(2),
              paddingBottom: hp(10),
              alignItems: 'center',
            }}>
            {renderDetail()}
            <CustomButton
              disabled={loading}
              loading={loading}
              text={Lang.detail_page_11}
              textStyle={{
                fontFamily: FONTS.semibold,
                fontSize: RFValue(12),
              }}
              colors={
                data?.find(
                  item => item.type === analysisData?.conversation_type,
                )?.color
              }
              onPress={() => {
                getAnalyze();
              }}
            />
            {renderMusicButton()}
            {renderGeneralStats()}
            {renderFirstMessage()}
            {renderStreak()}
            {renderMostUsedWords()}
            {renderMostUsedEmojis()}
          </ScrollView>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginTop: hp(5),
  },
  headerIcon: {
    width: wp(4),
    height: wp(4),
  },
  title: {
    fontSize: RFValue(15),
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: FONTS.bold,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 10,
    fontSize: 16,
  },
  statItem: {
    width: '48%',
    backgroundColor: 'rgba(150, 27, 251, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 2,
  },
  detailContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailText: {
    fontFamily: FONTS.semibold,
    fontSize: RFValue(13),
    marginTop: hp(1),
  },
  detailDescription: {
    fontFamily: FONTS.medium,
    fontSize: RFValue(18),
    marginTop: hp(-1),
    textAlign: 'center',
  },
  iconContainer: {
    width: wp(22),
    height: wp(22),
    borderRadius: wp(100),
    borderWidth: 1,
    marginTop: hp(-2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  statItem: {
    width: wp(42.5),
    height: hp(9),
    borderRadius: wp(4),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: wp(2),
    columnGap: wp(3),
    paddingLeft: wp(2),
  },
  generalStatsContainer: {
    width: wp(90),
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeContainer: {
    width: wp(42.5),
    height: hp(20),
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    paddingBottom: hp(2),
    paddingLeft: wp(2),
  },
  timeText: {
    fontSize: RFValue(20),
    fontFamily: FONTS.extraBold,
    color: '#fff',
    marginTop: hp(0.5),
  },
  firstMessageContainer: {
    width: wp(90),
    paddingVertical: hp(2),
    paddingHorizontal: wp(5),
    borderRadius: wp(4),
    alignSelf: 'center',
    alignItems: 'flex-start',
    overflow: 'hidden',
    borderWidth: 1,
  },
  firstMessageTitle: {
    fontSize: RFValue(11),
    fontFamily: FONTS.medium,
  },
  messagePart: {
    width: wp(3),
    height: hp(3),
    position: 'absolute',
    bottom: hp(-0.5),
  },
  streakContainer: {
    width: wp(90),
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakInContainer: {
    width: wp(43),
    height: hp(10),
    backgroundColor: '#5C59ED',
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    flexDirection: 'row',
  },
  streakTitle: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(9),
    color: '#D9D9FF',
  },
  streakCount: {
    fontFamily: FONTS.extraBold,
    fontSize: RFValue(14),
    color: '#FFADE3',
  },
  mostUsedWordsContainer: {
    width: wp(90),
    height: hp(10),
    borderRadius: wp(5),
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingBottom: hp(1.5),
    paddingLeft: wp(5),
    marginBottom: hp(1.5),
  },
  mostUsedWordsTitle: {
    fontFamily: FONTS.black,
    fontSize: RFValue(20),
    color: '#000',
    flex: 1,
    textAlignVertical: 'center',
    textAlign: 'center',
  },
  mostUsedWordsDescription: {
    width: wp(80),
    fontFamily: FONTS.regular,
    fontSize: RFValue(9),
    color: '#FFF8',
    textAlign: 'left',
  },
  mostUsedEmojisContainer: {
    width: wp(90),
    height: hp(10),
    borderRadius: wp(5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(2),
    marginTop: hp(-1.5),
  },

  mostUsedEmojisText: {
    fontFamily: FONTS.regular,
    fontSize: RFValue(9),
    color: '#FFF8',
    marginLeft: wp(3),
  },
  button: {
    width: wp(90),
    height: hp(7),
    borderRadius: wp(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: RFValue(12),
    fontFamily: FONTS.semibold,
  },
});

export default Analyze;
