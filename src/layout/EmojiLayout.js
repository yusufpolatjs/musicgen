import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import CustomLayout from './CustomLayout';

const EmojiLayout = ({
  emoji,
  title,
  description,
  backgroundColor,
  scale,
  is_premium,
  slideIndex,
}) => {
  return (
    <CustomLayout
      title={title}
      backgroundColor={backgroundColor || '#00CA5E'}
      scale={scale}
      slideIndex={slideIndex}
      premium={is_premium}>
      <View style={styles.container}>
        <Text style={styles.emoji}>{emoji}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    width: '100%',
    height: '100%',
  },
  emoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
});

export default EmojiLayout;
