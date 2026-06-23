// index.js
// Ponto de entrada do app no Expo. Registra o componente raiz (App.js)
// tanto no Expo Go quanto em builds nativas.

import { registerRootComponent } from "expo";

import App from "./App";

registerRootComponent(App);
