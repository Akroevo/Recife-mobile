// App.js
// Componente raiz do aplicativo Recife Saúde.
// Apenas monta o AppNavigator, que gerencia toda a navegação.

import React from "react";
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  return <AppNavigator />;
}
