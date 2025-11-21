import React, {useEffect} from 'react';
import {observer} from 'mobx-react-lite';
import {Stories} from '../../components';
import {BackHandler} from 'react-native';

const Preview = observer(
  ({props, navigation: {isFocused}, route: {params}}) => {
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

    return <Stories demo={params?.demo} isFocused={isFocused} />;
  },
);

export default Preview;
