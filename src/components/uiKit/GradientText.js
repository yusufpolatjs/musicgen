import React, {useState, useEffect} from 'react';
import {StyleSheet, Text} from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import {FONTS} from '../../constants';
import {RFValue, width, wp} from '../../helpers/Responsive';

const GradientText = ({
  text,
  textStyle,
  gradient = ['#FFB932', '#FF5732'],
  start = {x: 0, y: 0},
  end = {x: 1, y: 0},
  height,
  width,
}) => {
  const [textHeight, setTextHeight] = useState(0);

  const handleTextLayout = event => {
    const integerNumber = Math.floor(
      event.nativeEvent.lines[0].height * event.nativeEvent.lines.length,
    );
    setTextHeight(integerNumber);
  };

  useEffect(() => {}, [textHeight]);

  return (
    <MaskedView
      style={{
        width: width,
        flexDirection: 'row',
        height: height ? height : textHeight,
      }}
      maskElement={
        <Text onTextLayout={handleTextLayout} style={[styles.text, textStyle]}>
          {text}
        </Text>
      }>
      <LinearGradient
        colors={gradient}
        start={start}
        end={end}
        style={{flex: 1}}
      />
    </MaskedView>
  );
};

const styles = StyleSheet.create({
  text: {
    width: wp(80),
    fontSize: RFValue(22),
    fontFamily: FONTS.black,
    textAlign: 'center',
    alignSelf: 'center',
    color: 'black',
  },
});

export default GradientText;
