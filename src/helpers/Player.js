import store from '../store/store';

const SOUND = {
  stopResumeSound: isPlaying => {
    if (!Object.keys(store.sound).length > 0) {
      return;
    }
    if (isPlaying) {
      store.sound?.pause();
      store.update('isPlaying', false);
    } else {
      store.sound?.play();
      store.update('isPlaying', true);
    }
  },
  muteSound: () => {
    if (store.isPlaying) {
      store.sound?.pause();
      store.update('isPlaying', false);
    }
  },
  unmuteSound: () => {
    const whoosh = Object.keys(store.sound).length > 0;
    if (!store.isPlaying && store.mute && whoosh) {
      store.sound?.play();
      store.update('isPlaying', true);
    }
  },
};

export {SOUND};
