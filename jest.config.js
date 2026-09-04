/**
 * Runner de tests unitaires du package mobile.
 *
 * Portée volontairement restreinte à `src/lib/**` : ce sont des modules
 * TypeScript purs (aucun import React Native), donc `ts-jest` en environnement
 * Node suffit — pas besoin du preset `jest-expo` ni d'un simulateur.
 * Les tests de composants (rendu RN) restent à faire dans une itération dédiée.
 */
/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/lib'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { diagnostics: false }],
  },
};
