import {decode, encode} from 'base-64';
import {registerRootComponent} from 'expo';
import App from './App';

if (!global.btoa) {
  global.btoa = encode;
}

if (!global.atob) {
  global.atob = decode;
}

registerRootComponent(App);
