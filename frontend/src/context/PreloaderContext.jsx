import React, { createContext, useContext } from 'react';

export const PreloaderContext = createContext({ isPreloading: false });

export const usePreloader = () => useContext(PreloaderContext);
