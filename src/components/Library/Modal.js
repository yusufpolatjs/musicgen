import {observer} from 'mobx-react-lite';
import React, {useCallback, useEffect, useMemo} from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {wp} from '../../helpers/Responsive';

const {height: SCREEN_HEIGHT, width: SCREEN_WIDTH} = Dimensions.get('window');

export const ModalAnimationType = {
  SLIDE_FROM_BOTTOM: 'slideFromBottom',
  SLIDE_FROM_TOP: 'slideFromTop',
  SLIDE_FROM_LEFT: 'slideFromLeft',
  SLIDE_FROM_RIGHT: 'slideFromRight',
  FADE: 'fade',
  SCALE: 'scale',
};

export const ModalPosition = {
  CENTER: 'center',
  TOP: 'top',
  BOTTOM: 'bottom',
};

export const SwipeDirection = {
  TOP: 'top',
  BOTTOM: 'bottom',
  LEFT: 'left',
  RIGHT: 'right',
  VERTICAL: 'vertical',
  HORIZONTAL: 'horizontal',
};

const DEFAULT_SPRING_CONFIG = {
  damping: 25,
  mass: 1.2,
  stiffness: 80,
};

const KEYBOARD_ANIMATION_CONFIG = {
  duration: 250,
  easing: Easing.bezier(0.33, 1, 0.68, 1),
};

const INITIAL_POSITIONS = {
  [ModalAnimationType.SLIDE_FROM_BOTTOM]: {translateY: SCREEN_HEIGHT},
  [ModalAnimationType.SLIDE_FROM_TOP]: {translateY: -SCREEN_HEIGHT},
  [ModalAnimationType.SLIDE_FROM_LEFT]: {translateX: -SCREEN_WIDTH},
  [ModalAnimationType.SLIDE_FROM_RIGHT]: {translateX: SCREEN_WIDTH},
  [ModalAnimationType.SCALE]: {scale: 0},
};

const getInitialPosition = type => INITIAL_POSITIONS[type] || {};

const GESTURE_THRESHOLD = 100;
const VELOCITY_THRESHOLD = 500;
const DISMISS_THRESHOLD = 0.3; // 30% of screen height

const Modal = observer(
  ({
    isVisible = false,
    onBackdropPress,
    children,
    style,
    animationType = ModalAnimationType.SLIDE_FROM_BOTTOM,
    animationInTiming = 800,
    animationOutTiming = 400,
    springConfig = DEFAULT_SPRING_CONFIG,
    onSwipeComplete,
    swipeDirection = SwipeDirection.BOTTOM,
    backdropColor = '#000',
    position = ModalPosition.CENTER,
    avoidKeyboard = false,
    scrollEnabled = false,
    keyboardOffset = 0,
    scrollViewProps = {},
  }) => {
    const backdropOpacity = useSharedValue(0);
    const contentOpacity = useSharedValue(0);
    const translateY = useSharedValue(
      getInitialPosition(animationType).translateY || 0,
    );
    const translateX = useSharedValue(
      getInitialPosition(animationType).translateX || 0,
    );
    const scale = useSharedValue(
      getInitialPosition(animationType).scale !== undefined ? 0 : 1,
    );
    const keyboardHeight = useSharedValue(0);

    const gestureOffset = useSharedValue({x: 0, y: 0});

    const keyboardWillShow = useCallback(
      e => {
        const keyboardEndHeight = e.endCoordinates.height;
        if (position === ModalPosition.BOTTOM) {
          keyboardHeight.value = withTiming(
            keyboardEndHeight + keyboardOffset,
            KEYBOARD_ANIMATION_CONFIG,
          );
        }
      },
      [position, keyboardOffset, keyboardHeight],
    );

    const keyboardWillHide = useCallback(() => {
      keyboardHeight.value = withTiming(0, KEYBOARD_ANIMATION_CONFIG);
    }, [keyboardHeight]);

    useEffect(() => {
      if (!avoidKeyboard) return;

      const showEvent =
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvent =
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

      const keyboardShowSubscription = Keyboard.addListener(
        showEvent,
        keyboardWillShow,
      );
      const keyboardHideSubscription = Keyboard.addListener(
        hideEvent,
        keyboardWillHide,
      );

      return () => {
        keyboardShowSubscription?.remove();
        keyboardHideSubscription?.remove();
      };
    }, [avoidKeyboard, keyboardWillShow, keyboardWillHide]);

    const animationConfig = useMemo(
      () => ({
        in: {duration: animationInTiming},
        out: {duration: animationOutTiming},
      }),
      [animationInTiming, animationOutTiming],
    );

    const initialPos = useMemo(
      () => getInitialPosition(animationType),
      [animationType],
    );

    useEffect(() => {
      const config = isVisible ? animationConfig.in : animationConfig.out;

      backdropOpacity.value = withTiming(isVisible ? 1 : 0, config);
      contentOpacity.value = withTiming(isVisible ? 1 : 0, config);

      if (animationType !== ModalAnimationType.FADE) {
        translateY.value = withSpring(
          isVisible ? 0 : initialPos.translateY || 0,
          springConfig,
        );
        translateX.value = withSpring(
          isVisible ? 0 : initialPos.translateX || 0,
          springConfig,
        );
        scale.value = withSpring(
          isVisible ? 1 : initialPos.scale || 1,
          springConfig,
        );
      }
    }, [
      isVisible,
      animationType,
      springConfig,
      animationConfig,
      initialPos,
      backdropOpacity,
      contentOpacity,
      translateY,
      translateX,
      scale,
    ]);

    const isVerticalSwipe = useMemo(
      () =>
        swipeDirection === SwipeDirection.VERTICAL ||
        swipeDirection === SwipeDirection.TOP ||
        swipeDirection === SwipeDirection.BOTTOM,
      [swipeDirection],
    );

    const isHorizontalSwipe = useMemo(
      () =>
        swipeDirection === SwipeDirection.HORIZONTAL ||
        swipeDirection === SwipeDirection.LEFT ||
        swipeDirection === SwipeDirection.RIGHT,
      [swipeDirection],
    );

    const onGestureStart = useCallback(() => {
      gestureOffset.value = {x: translateX.value, y: translateY.value};
    }, [gestureOffset, translateX, translateY]);

    const onGestureUpdate = useCallback(
      event => {
        const {translationX, translationY} = event;

        // Optimized direction handling with smooth resistance
        switch (swipeDirection) {
          case SwipeDirection.TOP:
            if (translationY < 0) {
              // Add resistance for smoother feel
              const resistance = Math.max(
                0.3,
                1 - Math.abs(translationY) / (SCREEN_HEIGHT * 0.5),
              );
              translateY.value =
                gestureOffset.value.y + translationY * resistance;
            }
            break;
          case SwipeDirection.BOTTOM:
            if (translationY > 0) {
              // Add resistance for smoother feel
              const resistance = Math.max(
                0.3,
                1 - Math.abs(translationY) / (SCREEN_HEIGHT * 0.5),
              );
              translateY.value =
                gestureOffset.value.y + translationY * resistance;
            }
            break;
          case SwipeDirection.LEFT:
            if (translationX < 0) {
              const resistance = Math.max(
                0.3,
                1 - Math.abs(translationX) / (SCREEN_WIDTH * 0.5),
              );
              translateX.value =
                gestureOffset.value.x + translationX * resistance;
            }
            break;
          case SwipeDirection.RIGHT:
            if (translationX > 0) {
              const resistance = Math.max(
                0.3,
                1 - Math.abs(translationX) / (SCREEN_WIDTH * 0.5),
              );
              translateX.value =
                gestureOffset.value.x + translationX * resistance;
            }
            break;
          case SwipeDirection.VERTICAL:
            // Add resistance for both directions
            const yResistance = Math.max(
              0.3,
              1 - Math.abs(translationY) / (SCREEN_HEIGHT * 0.5),
            );
            translateY.value =
              gestureOffset.value.y + translationY * yResistance;
            break;
          case SwipeDirection.HORIZONTAL:
            const xResistance = Math.max(
              0.3,
              1 - Math.abs(translationX) / (SCREEN_WIDTH * 0.5),
            );
            translateX.value =
              gestureOffset.value.x + translationX * xResistance;
            break;
        }

        // Smooth backdrop opacity calculation with better curve
        const translation = isVerticalSwipe
          ? Math.abs(translationY)
          : Math.abs(translationX);
        const maxDistance = isVerticalSwipe
          ? SCREEN_HEIGHT * 0.6
          : SCREEN_WIDTH * 0.6;
        const progress = Math.min(translation / maxDistance, 1);
        // Use easing curve for smoother opacity transition
        const easedProgress = 1 - Math.pow(1 - progress, 2);
        backdropOpacity.value = Math.max(0.1, 1 - easedProgress);
      },
      [
        swipeDirection,
        gestureOffset,
        translateY,
        translateX,
        backdropOpacity,
        isVerticalSwipe,
      ],
    );

    const onGestureEnd = useCallback(
      event => {
        const {translationX, translationY, velocityX, velocityY} = event;
        let shouldClose = false;

        // Enhanced close detection with velocity and distance
        switch (swipeDirection) {
          case SwipeDirection.TOP:
            shouldClose =
              translationY < -GESTURE_THRESHOLD ||
              (velocityY < -VELOCITY_THRESHOLD && translationY < -50);
            break;
          case SwipeDirection.BOTTOM:
            shouldClose =
              translationY > GESTURE_THRESHOLD ||
              (velocityY > VELOCITY_THRESHOLD && translationY > 50) ||
              translationY > SCREEN_HEIGHT * DISMISS_THRESHOLD;
            break;
          case SwipeDirection.LEFT:
            shouldClose =
              translationX < -GESTURE_THRESHOLD ||
              (velocityX < -VELOCITY_THRESHOLD && translationX < -50);
            break;
          case SwipeDirection.RIGHT:
            shouldClose =
              translationX > GESTURE_THRESHOLD ||
              (velocityX > VELOCITY_THRESHOLD && translationX > 50);
            break;
          case SwipeDirection.VERTICAL:
            const yDistance = Math.abs(translationY);
            const yVelocity = Math.abs(velocityY);
            shouldClose =
              yDistance > GESTURE_THRESHOLD ||
              (yVelocity > VELOCITY_THRESHOLD && yDistance > 50) ||
              yDistance > SCREEN_HEIGHT * DISMISS_THRESHOLD;
            break;
          case SwipeDirection.HORIZONTAL:
            const xDistance = Math.abs(translationX);
            const xVelocity = Math.abs(velocityX);
            shouldClose =
              xDistance > GESTURE_THRESHOLD ||
              (xVelocity > VELOCITY_THRESHOLD && xDistance > 50) ||
              xDistance > SCREEN_WIDTH * DISMISS_THRESHOLD;
            break;
        }

        if (shouldClose) {
          // Smooth close animation with velocity consideration
          if (isVerticalSwipe) {
            const targetY =
              swipeDirection === SwipeDirection.TOP ||
              (swipeDirection === SwipeDirection.VERTICAL && translationY < 0)
                ? -SCREEN_HEIGHT * 1.2
                : SCREEN_HEIGHT * 1.2;

            // Use different spring config based on velocity
            const dynamicSpringConfig = {
              ...springConfig,
              velocity: isVerticalSwipe ? velocityY : velocityX,
              damping: Math.max(
                15,
                springConfig.damping - Math.abs(velocityY) / 100,
              ),
            };

            translateY.value = withSpring(targetY, dynamicSpringConfig);
          } else {
            const targetX =
              swipeDirection === SwipeDirection.LEFT ||
              (swipeDirection === SwipeDirection.HORIZONTAL && translationX < 0)
                ? -SCREEN_WIDTH * 1.2
                : SCREEN_WIDTH * 1.2;

            const dynamicSpringConfig = {
              ...springConfig,
              velocity: velocityX,
              damping: Math.max(
                15,
                springConfig.damping - Math.abs(velocityX) / 100,
              ),
            };

            translateX.value = withSpring(targetX, dynamicSpringConfig);
          }

          // Faster fade out for quick swipes
          const fadeOutDuration = Math.max(
            200,
            animationOutTiming -
              Math.abs(isVerticalSwipe ? velocityY : velocityX) / 5,
          );
          backdropOpacity.value = withTiming(0, {duration: fadeOutDuration});
          contentOpacity.value = withTiming(0, {duration: fadeOutDuration});

          if (onSwipeComplete) {
            runOnJS(onSwipeComplete)();
          }
        } else {
          // Smooth reset animation
          const resetSpringConfig = {
            ...springConfig,
            velocity: isVerticalSwipe ? velocityY : velocityX,
          };

          translateY.value = withSpring(0, resetSpringConfig);
          translateX.value = withSpring(0, resetSpringConfig);
          backdropOpacity.value = withTiming(1, {
            duration: Math.max(300, animationInTiming / 2),
          });
        }
      },
      [
        swipeDirection,
        translateY,
        translateX,
        backdropOpacity,
        contentOpacity,
        springConfig,
        animationInTiming,
        animationOutTiming,
        onSwipeComplete,
        isVerticalSwipe,
      ],
    );

    const panGesture = useMemo(
      () =>
        Gesture.Pan()
          .enabled(!!onSwipeComplete)
          .onStart(onGestureStart)
          .onUpdate(onGestureUpdate)
          .onEnd(onGestureEnd),
      [onSwipeComplete, onGestureStart, onGestureUpdate, onGestureEnd],
    );

    const onTapGesture = useCallback(() => {
      if (onBackdropPress) {
        runOnJS(onBackdropPress)();
      }
    }, [onBackdropPress]);

    const tapGesture = useMemo(
      () => Gesture.Tap().onStart(onTapGesture),
      [onTapGesture],
    );

    const backdropStyle = useAnimatedStyle(
      () => ({
        opacity: backdropOpacity.value,
      }),
      [backdropOpacity],
    );

    const containerStyle = useAnimatedStyle(() => {
      const transform = [
        {translateY: translateY.value},
        {translateX: translateX.value},
        {scale: scale.value},
      ];

      const style = {
        opacity: contentOpacity.value,
        transform,
        alignItems: 'center',
      };

      if (position === ModalPosition.BOTTOM) {
        style.marginBottom = keyboardHeight.value;
      }

      return style;
    }, [
      contentOpacity,
      translateY,
      translateX,
      scale,
      position,
      keyboardHeight,
    ]);

    const justifyContent = useMemo(() => {
      switch (position) {
        case ModalPosition.CENTER:
          return 'center';
        case ModalPosition.TOP:
          return 'flex-start';
        case ModalPosition.BOTTOM:
        default:
          return 'flex-end';
      }
    }, [position]);

    const wrapperStyle = useMemo(
      () => ({
        ...styles.wrapper,
        justifyContent,
      }),
      [justifyContent],
    );

    const keyboardViewStyle = useMemo(
      () => ({
        ...styles.keyboardView,
        justifyContent,
      }),
      [justifyContent],
    );

    const ModalContent = useMemo(
      () => (
        <Animated.View style={[styles.container, containerStyle, style]}>
          {scrollEnabled ? (
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              {...scrollViewProps}>
              {children}
            </ScrollView>
          ) : (
            children
          )}
        </Animated.View>
      ),
      [containerStyle, style, scrollEnabled, scrollViewProps, children],
    );

    if (!isVisible && backdropOpacity.value === 0) return null;

    return (
      <GestureHandlerRootView style={wrapperStyle}>
        <GestureDetector gesture={tapGesture}>
          <Animated.View
            style={[
              styles.backdrop,
              backdropStyle,
              {backgroundColor: backdropColor},
            ]}
          />
        </GestureDetector>

        {avoidKeyboard ? (
          <KeyboardAvoidingView
            behavior="padding"
            style={keyboardViewStyle}
            pointerEvents="box-none">
            <GestureDetector gesture={panGesture}>
              <Animated.View style={containerStyle}>
                {ModalContent}
              </Animated.View>
            </GestureDetector>
          </KeyboardAvoidingView>
        ) : (
          <GestureDetector gesture={panGesture}>
            <Animated.View style={containerStyle}>{ModalContent}</Animated.View>
          </GestureDetector>
        )}
      </GestureHandlerRootView>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  keyboardView: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    width: wp(100),
  },
});

export default Modal;
