import React, {useEffect, useState} from 'react';
import {View, TouchableOpacity, Image, TextInput} from 'react-native';
import {RFValue, wp, hp} from '../../helpers/Responsive';
import {useNavigation} from '@react-navigation/native';
import {FONTS, images} from '../../constants';

const CustomTextInput = ({
  placeholder,
  value,
  onChangeText,
  editable,
  secure,
  closeIcon,
  keyboardType = 'default',
  maxLength,
  marginTop,
  multiline = false,
}) => {
  const navigation = useNavigation();
  const [isFocused, setIsFocused] = useState(false);
  const [isSecure, setIsSecure] = useState(secure ? true : false);

  useEffect(() => {}, [isSecure]);

  return (
    <View
      style={{
        width: wp(90),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: wp(4),
        borderWidth: 0.5,
        paddingHorizontal: wp(2),
        paddingVertical: hp(0.5),
        borderColor: 'rgba(255, 255, 255, 0.1)',
        marginTop: marginTop,
        backgroundColor: 'rgba(255, 255, 255, 0)',
        overflow: 'hidden',
      }}>
      <View>
        <Image
          resizeMode="contain"
          source={images.blur}
          style={{
            width: wp(19),
            height: wp(19),
            position: 'absolute',
            tintColor: 'white',
            top: wp(-6),
            left: wp(-5),
            opacity: 0.3,
          }}
        />
        <Image
          resizeMode="contain"
          source={images.tab2}
          style={{
            width: wp(6),
            height: wp(6),
            tintColor: 'white',
            marginHorizontal: wp(2),
          }}
        />
      </View>
      <TextInput
        maxLength={maxLength}
        textAlignVertical={multiline ? 'top' : 'center'}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        keyboardType={keyboardType}
        secureTextEntry={isSecure}
        editable={editable}
        placeholder={placeholder}
        value={value}
        selectionColor={'white'}
        placeholderTextColor="rgba(255, 255, 255, 0.8)"
        onFocus={() => [setIsFocused(true)]}
        onBlur={() => [setIsFocused(false)]}
        onChangeText={onChangeText}
        style={{
          color: '#FFF',
          fontFamily: FONTS.semibold,
          fontSize: RFValue(12),
          width: wp(75),
          height: hp(6),
        }}
      />

      {value?.length > 0 && (
        <TouchableOpacity
          style={{
            width: wp(6),
            height: wp(6),
            backgroundColor: 'rgba(255, 255, 255, 0.07)',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: wp(100),
            position: 'absolute',
            right: wp(3),
            top: multiline ? hp(2.5) : null,
            marginTop: hp(-0.5),
          }}
          onPress={() => {
            onChangeText('');
          }}>
          <Image
            resizeMode="contain"
            source={images.close}
            style={{width: wp(2.5), height: wp(2.5)}}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CustomTextInput;
